"use client";

import { useCallback, useEffect, useState } from "react";
import {
  DEFAULT_CATEGORIES,
  DEFAULT_MENU,
  DEFAULT_OFFERS,
  DEFAULT_SETTINGS
} from "@/data/defaults";
import { calculateOrderTotals, mergeOrderItems } from "@/lib/billing";
import { STORE_SYNC_EVENT, syamStorage } from "@/lib/storage";
import type {
  CartItem,
  KotTicket,
  MenuItem,
  Offer,
  OrderLineItem,
  OrderRecord,
  OrderStatus,
  RestaurantSettings
} from "@/types/restaurant";

interface StoreSnapshot {
  hydrated: boolean;
  settings: RestaurantSettings;
  categories: string[];
  menu: MenuItem[];
  offers: Offer[];
  orders: OrderRecord[];
  cart: CartItem[];
}

export interface AddToCartPayload {
  id: string;
  name: string;
  portion: string;
  price: number;
  image?: string;
  jainAvailable?: boolean;
  qty?: number;
  specialInstruction?: string;
}

export function useSyamStore() {
  // Initial SSR-safe defaults match pre-rendered HTML to prevent hydration mismatch
  const [state, setState] = useState<StoreSnapshot>({
    hydrated: false,
    settings: DEFAULT_SETTINGS,
    categories: DEFAULT_CATEGORIES,
    menu: DEFAULT_MENU,
    offers: DEFAULT_OFFERS,
    orders: [],
    cart: []
  });

  const refresh = useCallback(() => {
    setState({
      hydrated: true,
      settings: syamStorage.getSettings(),
      categories: syamStorage.getCategories(),
      menu: syamStorage.getMenu(),
      offers: syamStorage.getOffers(),
      orders: syamStorage.getOrders(),
      cart: syamStorage.getCart()
    });
  }, []);

  useEffect(() => {
    refresh();
    window.addEventListener("storage", refresh);
    window.addEventListener(STORE_SYNC_EVENT, refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener(STORE_SYNC_EVENT, refresh);
    };
  }, [refresh]);

  const updateSettings = useCallback((next: RestaurantSettings) => {
    syamStorage.saveSettings(next);
  }, []);

  const addDish = useCallback((dish: Omit<MenuItem, "id">) => {
    const current = syamStorage.getMenu();
    const created: MenuItem = {
      ...dish,
      id: `sr-${Date.now().toString(36)}`
    };
    syamStorage.saveMenu([created, ...current]);
    return created;
  }, []);

  const updateDish = useCallback((id: string, patch: Partial<MenuItem>) => {
    const current = syamStorage.getMenu();
    const updated = current.map((item) =>
      item.id === id ? { ...item, ...patch } : item
    );
    syamStorage.saveMenu(updated);
  }, []);

  const deleteDish = useCallback((id: string) => {
    const current = syamStorage.getMenu();
    syamStorage.saveMenu(current.filter((item) => item.id !== id));
  }, []);

  const addToCart = useCallback((payload: AddToCartPayload) => {
    const portion = payload.portion || "Regular";
    const instruction = (payload.specialInstruction || "").trim();
    const qtyToAdd = Math.max(1, Number(payload.qty) || 1);
    const key = instruction
      ? `${payload.id}::${portion}::${instruction.toLowerCase()}`
      : `${payload.id}::${portion}`;
    const current = syamStorage.getCart();
    const existingIdx = current.findIndex((c) => c.key === key);
    if (existingIdx >= 0) {
      const next = current.map((c, idx) =>
        idx === existingIdx ? { ...c, qty: c.qty + qtyToAdd } : c
      );
      syamStorage.saveCart(next);
    } else {
      const next: CartItem[] = [
        ...current,
        {
          key,
          id: payload.id,
          name: payload.name,
          portion,
          price: Number(payload.price) || 0,
          qty: qtyToAdd,
          image: payload.image,
          jainAvailable: payload.jainAvailable,
          specialInstruction: instruction
        }
      ];
      syamStorage.saveCart(next);
    }
  }, []);

  const updateCartQty = useCallback((key: string, delta: number) => {
    const current = syamStorage.getCart();
    const next = current
      .map((item) => (item.key === key ? { ...item, qty: item.qty + delta } : item))
      .filter((item) => item.qty > 0);
    syamStorage.saveCart(next);
  }, []);

  const updateCartInstruction = useCallback((key: string, specialInstruction: string) => {
    const current = syamStorage.getCart();
    const next = current.map((item) =>
      item.key === key ? { ...item, specialInstruction } : item
    );
    syamStorage.saveCart(next);
  }, []);

  const removeFromCart = useCallback((key: string) => {
    const current = syamStorage.getCart();
    syamStorage.saveCart(current.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    syamStorage.clearCart();
  }, []);

  const addOrder = useCallback((order: OrderRecord) => {
    const current = syamStorage.getOrders();
    syamStorage.saveOrders([order, ...current]);
  }, []);

  const updateOrder = useCallback((id: string, patch: Partial<OrderRecord>) => {
    const current = syamStorage.getOrders();
    const next = current.map((o) =>
      o.id === id ? { ...o, ...patch, updatedAtIso: new Date().toISOString() } : o
    );
    syamStorage.saveOrders(next);
  }, []);

  const updateOrderStatus = useCallback((id: string, status: OrderStatus) => {
    const current = syamStorage.getOrders();
    const next = current.map((o) =>
      o.id === id ? { ...o, status, updatedAtIso: new Date().toISOString() } : o
    );
    syamStorage.saveOrders(next);
  }, []);

  const appendKotToOrder = useCallback(
    (
      orderId: string,
      newItems: OrderLineItem[],
      kotNotes = ""
    ): { updatedOrder: OrderRecord; newKot: KotTicket } | null => {
      const current = syamStorage.getOrders();
      const target = current.find((o) => o.id === orderId);
      if (!target || newItems.length === 0) return null;

      const settings = syamStorage.getSettings();
      const offers = syamStorage.getOffers();
      const newKotNo = syamStorage.nextKotNumber();
      const now = new Date();
      const nowIso = now.toISOString();
      const nowDisplay = now.toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short"
      });

      const taggedNewItems = newItems.map((it) => ({ ...it, kotNo: newKotNo }));
      const existingKots: KotTicket[] =
        target.kots && target.kots.length > 0
          ? target.kots
          : [
              {
                kotNo: target.kotNo,
                createdAt: target.createdAt,
                createdAtIso: target.createdAtIso || nowIso,
                items: target.items,
                notes: target.notes
              }
            ];

      const newKot: KotTicket = {
        kotNo: newKotNo,
        createdAt: nowDisplay,
        createdAtIso: nowIso,
        items: taggedNewItems,
        notes: kotNotes.trim() || undefined
      };

      const combinedItems = mergeOrderItems(target.items, taggedNewItems);
      const recalculatedTotals = calculateOrderTotals({
        items: combinedItems,
        gstPercent: settings.gstPercent,
        couponCode: target.totals.couponCode,
        offers
      });

      const updatedOrder: OrderRecord = {
        ...target,
        kotNo: newKotNo,
        kots: [...existingKots, newKot],
        items: combinedItems,
        totals: recalculatedTotals,
        notes:
          kotNotes.trim() && target.notes
            ? `${target.notes} | ${newKotNo}: ${kotNotes.trim()}`
            : kotNotes.trim() || target.notes,
        status: target.status === "Billed/Paid" ? "New" : target.status || "New",
        updatedAtIso: nowIso
      };

      syamStorage.saveOrders(current.map((o) => (o.id === orderId ? updatedOrder : o)));
      return { updatedOrder, newKot };
    },
    []
  );

  const clearOrders = useCallback(() => {
    syamStorage.saveOrders([]);
  }, []);

  const combineTableOrders = useCallback((tableNo: string): OrderRecord | null => {
    const current = syamStorage.getOrders();
    const matching = current.filter(
      (o) =>
        o.orderType === "Dine-In" &&
        o.tableNo === tableNo &&
        (o.status || "New") !== "Billed/Paid"
    );
    if (matching.length <= 1) return matching[0] || null;

    const settings = syamStorage.getSettings();
    const offers = syamStorage.getOffers();
    // Oldest order becomes the master bill
    const sorted = [...matching].reverse();
    const primary = sorted[0];
    let combinedItems = [...primary.items];
    const combinedKots: KotTicket[] =
      primary.kots && primary.kots.length > 0
        ? [...primary.kots]
        : [
            {
              kotNo: primary.kotNo,
              createdAt: primary.createdAt,
              createdAtIso: primary.createdAtIso || new Date().toISOString(),
              items: primary.items,
              notes: primary.notes
            }
          ];
    const noteParts = primary.notes ? [primary.notes] : [];

    for (let i = 1; i < sorted.length; i++) {
      const extra = sorted[i];
      combinedItems = mergeOrderItems(combinedItems, extra.items);
      const extraKots: KotTicket[] =
        extra.kots && extra.kots.length > 0
          ? extra.kots
          : [
              {
                kotNo: extra.kotNo,
                createdAt: extra.createdAt,
                createdAtIso: extra.createdAtIso || new Date().toISOString(),
                items: extra.items,
                notes: extra.notes
              }
            ];
      combinedKots.push(...extraKots);
      if (extra.notes) noteParts.push(extra.notes);
    }

    const totals = calculateOrderTotals({
      items: combinedItems,
      gstPercent: settings.gstPercent,
      couponCode: primary.totals.couponCode,
      offers
    });

    const mergedOrder: OrderRecord = {
      ...primary,
      kotNo: combinedKots[combinedKots.length - 1]?.kotNo || primary.kotNo,
      kots: combinedKots,
      items: combinedItems,
      totals,
      notes: noteParts.join(" | "),
      status: "Billed/Paid",
      updatedAtIso: new Date().toISOString()
    };

    const removeIds = new Set(sorted.slice(1).map((o) => o.id));
    const nextOrders = current
      .filter((o) => !removeIds.has(o.id))
      .map((o) => (o.id === primary.id ? mergedOrder : o));

    syamStorage.saveOrders(nextOrders);
    return mergedOrder;
  }, []);

  const resetAll = useCallback(() => {
    syamStorage.resetToDefaults();
  }, []);

  return {
    ...state,
    refresh,
    updateSettings,
    addDish,
    updateDish,
    deleteDish,
    addToCart,
    updateCartQty,
    updateCartInstruction,
    removeFromCart,
    clearCart,
    addOrder,
    updateOrder,
    updateOrderStatus,
    appendKotToOrder,
    combineTableOrders,
    clearOrders,
    resetAll
  };
}
