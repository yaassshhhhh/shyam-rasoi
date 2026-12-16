"use client";

import { useMemo, useState } from "react";
import {
  calculateOrderTotals,
  formatINR,
  getNextOrderStatus,
  isOrderFromToday,
  ORDER_STATUS_FLOW
} from "@/lib/billing";
import { syamStorage } from "@/lib/storage";
import type {
  KotTicket,
  MenuItem,
  Offer,
  OrderLineItem,
  OrderRecord,
  OrderStatus,
  OrderType,
  PaymentMethod,
  RestaurantSettings
} from "@/types/restaurant";
import { PrintTicketModal, type PrintMode } from "./PrintTicketModal";

interface KotBillingPanelProps {
  settings: RestaurantSettings;
  categories: string[];
  menu: MenuItem[];
  offers: Offer[];
  orders: OrderRecord[];
  onSaveOrder: (order: OrderRecord) => void;
  onUpdateOrderStatus: (id: string, status: OrderStatus) => void;
  onAppendKot: (
    orderId: string,
    newItems: OrderLineItem[],
    kotNotes?: string
  ) => { updatedOrder: OrderRecord; newKot: KotTicket } | null;
  onCombineTableOrders: (tableNo: string) => OrderRecord | null;
  onClearOrders: () => void;
}

const PORTION_REGEX = /^(.*?)\s*-\s*(Quarter|Half|Full)$/i;

function splitDishPortion(rawName: string): { name: string; portion: string } {
  const match = rawName.match(PORTION_REGEX);
  if (!match) return { name: rawName.trim(), portion: "Regular" };
  return {
    name: match[1].trim(),
    portion: match[2].charAt(0).toUpperCase() + match[2].slice(1).toLowerCase()
  };
}

function statusBadgeClass(status: OrderStatus): string {
  switch (status) {
    case "New":
      return "pos-status-badge status-new";
    case "Preparing":
      return "pos-status-badge status-preparing";
    case "Ready":
      return "pos-status-badge status-ready";
    case "Served/Delivered":
      return "pos-status-badge status-served";
    case "Billed/Paid":
      return "pos-status-badge status-paid";
  }
}

export function KotBillingPanel({
  settings,
  categories,
  menu,
  offers,
  orders,
  onSaveOrder,
  onUpdateOrderStatus,
  onAppendKot,
  onCombineTableOrders,
  onClearOrders
}: KotBillingPanelProps) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [orderType, setOrderType] = useState<OrderType>("Dine-In");
  const [tableNo, setTableNo] = useState("1");
  const [waiterName, setWaiterName] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Cash");
  const [notes, setNotes] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [manualDiscount, setManualDiscount] = useState(0);
  const [cart, setCart] = useState<OrderLineItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<"Active" | "All" | OrderStatus>("Active");
  const [targetOrderId, setTargetOrderId] = useState<string | null>(null);
  const [preview, setPreview] = useState<{
    mode: PrintMode;
    order: OrderRecord;
    kotTicket?: KotTicket;
  } | null>(null);

  const targetOrder = useMemo(
    () => (targetOrderId ? orders.find((o) => o.id === targetOrderId) || null : null),
    [orders, targetOrderId]
  );

  // Today's Dashboard KPIs
  const dashboardStats = useMemo(() => {
    const todaysOrders = orders.filter(isOrderFromToday);
    const todaysSale = todaysOrders.reduce(
      (sum, o) => sum + (Number(o.totals?.grandTotal) || 0),
      0
    );
    const newCount = orders.filter((o) => (o.status || "New") === "New").length;
    const preparingCount = orders.filter((o) => o.status === "Preparing").length;
    const readyCount = orders.filter((o) => o.status === "Ready").length;
    const activeTables = new Set(
      orders
        .filter((o) => o.orderType === "Dine-In" && (o.status || "New") !== "Billed/Paid")
        .map((o) => o.tableNo)
    );

    return {
      todaysCount: todaysOrders.length,
      todaysSale,
      pendingKotCount: newCount + preparingCount,
      newCount,
      preparingCount,
      readyCount,
      activeTablesCount: activeTables.size
    };
  }, [orders]);

  // Tables with >1 active unbilled order so staff can combine & bill together
  const multiOrderTables = useMemo(() => {
    const counts = new Map<string, number>();
    for (const o of orders) {
      if (o.orderType === "Dine-In" && (o.status || "New") !== "Billed/Paid") {
        counts.set(o.tableNo, (counts.get(o.tableNo) || 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .filter(([, count]) => count > 1)
      .map(([tNo, count]) => ({ tableNo: tNo, count }));
  }, [orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const st = o.status || "New";
      if (statusFilter === "All") return true;
      if (statusFilter === "Active") return st !== "Billed/Paid";
      return st === statusFilter;
    });
  }, [orders, statusFilter]);

  const visibleMenu = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menu.filter((d) => {
      if (d.available === false) return false;
      if (selectedCategory !== "All" && d.category !== selectedCategory) return false;
      if (q && !`${d.name} ${d.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [menu, selectedCategory, search]);

  const totals = useMemo(
    () =>
      calculateOrderTotals({
        items: cart,
        gstPercent: settings.gstPercent,
        couponCode,
        offers,
        manualDiscountPercent: manualDiscount
      }),
    [cart, settings.gstPercent, couponCode, offers, manualDiscount]
  );

  const addToCart = (dish: MenuItem) => {
    const { name, portion } = splitDishPortion(dish.name);
    setCart((prev) => {
      const idx = prev.findIndex(
        (i) => i.id === dish.id && (i.portion || "Regular") === portion
      );
      if (idx >= 0) {
        return prev.map((item, i) => (i === idx ? { ...item, qty: item.qty + 1 } : item));
      }
      return [
        ...prev,
        { id: dish.id, name, portion, price: Number(dish.price), qty: 1 }
      ];
    });
  };

  const updateQty = (idx: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item, i) => (i === idx ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  const updateItemNote = (idx: number, specialInstruction: string) => {
    setCart((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, specialInstruction } : item))
    );
  };

  const resetOrder = () => {
    setCart([]);
    setNotes("");
    setCustomerName("");
    setCustomerPhone("");
    setDeliveryAddress("");
    setCouponCode("");
    setManualDiscount(0);
    setTargetOrderId(null);
  };

  const handleSendAddOnKot = () => {
    if (!targetOrder) return;
    if (!cart.length) {
      window.alert("Please select at least one new dish to add to this table.");
      return;
    }
    const result = onAppendKot(targetOrder.id, cart, notes);
    if (!result) return;
    setPreview({
      mode: "kot",
      order: result.updatedOrder,
      kotTicket: result.newKot
    });
    setCart([]);
    setNotes("");
    setTargetOrderId(null);
  };

  const handleCreateTicket = (mode: PrintMode) => {
    if (!cart.length) {
      window.alert("Please add at least one dish first.");
      return;
    }
    const now = new Date();
    const nowIso = now.toISOString();
    const createdAt = now.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short"
    });
    const nums = syamStorage.nextOrderNumbers();
    const taggedItems: OrderLineItem[] = cart.map((c) => ({
      ...c,
      kotNo: nums.kotNo
    }));

    const record: OrderRecord = {
      id: `ord-${Date.now().toString(36)}`,
      kotNo: nums.kotNo,
      kots: [
        {
          kotNo: nums.kotNo,
          createdAt,
          createdAtIso: nowIso,
          items: taggedItems,
          notes: notes.trim() || undefined
        }
      ],
      billNo: nums.billNo,
      createdAt,
      createdAtIso: nowIso,
      updatedAtIso: nowIso,
      orderType,
      tableNo: orderType === "Dine-In" ? tableNo : orderType,
      waiterName: waiterName.trim() || "Staff",
      customerName:
        customerName.trim() ||
        (orderType === "Dine-In" ? `Table ${tableNo} Guest` : "Walk-in Guest"),
      customerPhone: customerPhone.trim() || undefined,
      deliveryAddress:
        orderType === "Home Delivery" ? deliveryAddress.trim() || undefined : undefined,
      paymentMethod,
      status: mode === "bill" ? "Billed/Paid" : "New",
      notes: notes.trim(),
      items: taggedItems,
      totals,
      source: "pos"
    };
    onSaveOrder(record);
    setPreview({ mode, order: record });
    resetOrder();
  };

  const handleFinalBill = (order: OrderRecord) => {
    if ((order.status || "New") !== "Billed/Paid") {
      onUpdateOrderStatus(order.id, "Billed/Paid");
    }
    setPreview({
      mode: "bill",
      order: { ...order, status: "Billed/Paid" }
    });
  };

  const handleCombineTableBill = (tNo: string) => {
    const merged = onCombineTableOrders(tNo);
    if (merged) {
      setPreview({ mode: "bill", order: merged });
    }
  };

  const halfGst = (totals.gstRate / 2).toFixed(2).replace(/\.?0+$/, "");

  return (
    <>
      {/* POS Dashboard KPIs */}
      <section className="pos-kpi-grid" aria-label="Today's POS summary">
        <div className="pos-kpi-card">
          <span className="pos-kpi-label">Today&apos;s Orders</span>
          <strong className="pos-kpi-value">{dashboardStats.todaysCount}</strong>
          <span className="pos-kpi-sub">Total orders placed today</span>
        </div>
        <div className="pos-kpi-card">
          <span className="pos-kpi-label">Today&apos;s Total Sale</span>
          <strong className="pos-kpi-value pos-kpi-gold">
            {formatINR(dashboardStats.todaysSale)}
          </strong>
          <span className="pos-kpi-sub">Incl. GST (5% CGST+SGST)</span>
        </div>
        <div className="pos-kpi-card">
          <span className="pos-kpi-label">Pending KOTs</span>
          <strong className="pos-kpi-value pos-kpi-alert">
            {dashboardStats.pendingKotCount}
          </strong>
          <span className="pos-kpi-sub">
            {dashboardStats.newCount} New • {dashboardStats.preparingCount} Preparing •{" "}
            {dashboardStats.readyCount} Ready
          </span>
        </div>
        <div className="pos-kpi-card">
          <span className="pos-kpi-label">Active Tables</span>
          <strong className="pos-kpi-value">{dashboardStats.activeTablesCount}</strong>
          <span className="pos-kpi-sub">Dine-in tables unbilled</span>
        </div>
      </section>

      <div className="pos-grid">
        {/* Dish Picker */}
        <div className="pos-card">
          <div className="pos-card-title">
            <span>Select Dishes</span>
            <input
              type="search"
              className="pos-input"
              style={{ maxWidth: "220px" }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search dish..."
            />
          </div>
          <div className="pos-pill-row">
            {["All", ...categories].map((c) => (
              <button
                key={c}
                type="button"
                className={`pos-pill ${selectedCategory === c ? "active" : ""}`}
                onClick={() => setSelectedCategory(c)}
              >
                {c}
              </button>
            ))}
          </div>
          <div className="pos-menu-grid">
            {visibleMenu.map((dish) => (
              <div key={dish.id} className="pos-dish-tile">
                <img src={dish.image || "/images/hero-thali.jpg"} alt={dish.name} />
                <div className="pos-dish-info">
                  <div className="pos-dish-name">{dish.name}</div>
                  <div style={{ fontSize: "0.72rem", color: "var(--ink-muted)" }}>
                    {dish.category}
                  </div>
                  <div className="pos-dish-bottom">
                    <strong>{formatINR(dish.price)}</strong>
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      onClick={() => addToCart(dish)}
                    >
                      + Add
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Active Ticket / Add-on KOT Builder */}
        <div className="pos-card">
          <div className="pos-card-title">
            <span>
              {targetOrder
                ? `Add Items → ${targetOrder.orderType === "Dine-In" ? `Table ${targetOrder.tableNo}` : targetOrder.billNo}`
                : "Current Order Ticket"}
            </span>
            <button type="button" className="btn btn-sm btn-outline" onClick={resetOrder}>
              {targetOrder ? "Cancel Add-On" : "New Order"}
            </button>
          </div>

          {targetOrder ? (
            <div className="pos-addon-banner">
              <div>
                <strong>Adding to {targetOrder.billNo}</strong>{" "}
                <span>
                  ({targetOrder.orderType}
                  {targetOrder.orderType === "Dine-In" ? ` • Table ${targetOrder.tableNo}` : ""})
                </span>
              </div>
              <div style={{ fontSize: "0.78rem", color: "var(--ink-muted)" }}>
                Existing KOTs:{" "}
                {targetOrder.kots?.map((k) => k.kotNo).join(", ") || targetOrder.kotNo}. New
                items will generate a separate add-on KOT and update the final table bill.
              </div>
            </div>
          ) : (
            <div className="meta-grid">
              <div className="field" style={{ gridColumn: "1 / -1" }}>
                <label>Order Type</label>
                <div className="segmented segmented-3">
                  {(["Dine-In", "Takeaway", "Home Delivery"] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      className={orderType === t ? "active" : ""}
                      onClick={() => setOrderType(t)}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
              {orderType === "Dine-In" && (
                <div className="field">
                  <label htmlFor="tableNo">Table Number</label>
                  <select
                    id="tableNo"
                    className="pos-select"
                    value={tableNo}
                    onChange={(e) => setTableNo(e.target.value)}
                  >
                    {Array.from({ length: 12 }, (_, idx) => String(idx + 1)).map((n) => (
                      <option key={n} value={n}>
                        Table {n}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className="field">
                <label htmlFor="waiterName">Waiter / Staff</label>
                <input
                  id="waiterName"
                  type="text"
                  className="pos-input"
                  value={waiterName}
                  onChange={(e) => setWaiterName(e.target.value)}
                  placeholder="e.g. Ramesh"
                />
              </div>
              <div className="field">
                <label htmlFor="customerName">Customer Name</label>
                <input
                  id="customerName"
                  type="text"
                  className="pos-input"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Guest / Walk-in"
                />
              </div>
              <div className="field">
                <label htmlFor="customerPhone">Phone (for WhatsApp)</label>
                <input
                  id="customerPhone"
                  type="tel"
                  className="pos-input"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="10-digit mobile"
                />
              </div>
              {orderType === "Home Delivery" && (
                <div className="field" style={{ gridColumn: "1 / -1" }}>
                  <label htmlFor="deliveryAddress">Delivery Address</label>
                  <input
                    id="deliveryAddress"
                    type="text"
                    className="pos-input"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Full street address..."
                  />
                </div>
              )}
              <div className="field" style={{ gridColumn: "1 / -1" }}>
                <label>Payment Method</label>
                <div className="segmented segmented-3">
                  {(["Cash", "UPI", "Card"] as const).map((pm) => (
                    <button
                      key={pm}
                      type="button"
                      className={paymentMethod === pm ? "active" : ""}
                      onClick={() => setPaymentMethod(pm)}
                    >
                      {pm}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="field" style={{ marginBottom: "0.65rem" }}>
            <label htmlFor="kitchenNotes">Kitchen Notes (Jain / Spice Level)</label>
            <input
              id="kitchenNotes"
              type="text"
              className="pos-input"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Jain preparation, less spicy"
            />
          </div>

          <div className="cart-list">
            {cart.length === 0 ? (
              <p
                style={{
                  color: "var(--ink-muted)",
                  fontSize: "0.86rem",
                  padding: "0.9rem 0",
                  margin: 0
                }}
              >
                Tap dishes on the left to add them to this {targetOrder ? "add-on KOT" : "order"}.
              </p>
            ) : (
              cart.map((item, idx) => (
                <div key={`${item.id}-${item.portion}-${idx}`} className="cart-row-wrap">
                  <div className="cart-row">
                    <div>
                      <strong>
                        {item.name}
                        {item.portion && item.portion !== "Regular"
                          ? ` (${item.portion})`
                          : ""}
                      </strong>
                      <div style={{ fontSize: "0.75rem", color: "var(--ink-muted)" }}>
                        {formatINR(item.price)} each
                      </div>
                    </div>
                    <div className="qty-box">
                      <button
                        type="button"
                        onClick={() => updateQty(idx, -1)}
                        aria-label="Decrease"
                      >
                        -
                      </button>
                      <span>{item.qty}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(idx, 1)}
                        aria-label="Increase"
                      >
                        +
                      </button>
                    </div>
                    <strong style={{ minWidth: "58px", textAlign: "right" }}>
                      {formatINR(item.price * item.qty)}
                    </strong>
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={() => updateQty(idx, -item.qty)}
                      title="Remove item"
                    >
                      ×
                    </button>
                  </div>
                  <input
                    type="text"
                    className="pos-input pos-item-note-input"
                    value={item.specialInstruction || ""}
                    onChange={(e) => updateItemNote(idx, e.target.value)}
                    placeholder="Item note (e.g. less spicy, Jain)"
                  />
                </div>
              ))
            )}
          </div>

          {!targetOrder && (
            <div className="meta-grid" style={{ marginBottom: "0.65rem" }}>
              <div className="field">
                <label htmlFor="couponSelect">Apply Offer / Coupon</label>
                <select
                  id="couponSelect"
                  className="pos-select"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                >
                  <option value="">No Coupon</option>
                  {offers.map((o) => (
                    <option key={o.id} value={o.code}>
                      {o.code} — {o.title}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="manualDiscount">Extra Discount (%)</label>
                <input
                  id="manualDiscount"
                  type="number"
                  className="pos-input"
                  min={0}
                  max={50}
                  value={manualDiscount}
                  onChange={(e) => setManualDiscount(Number(e.target.value) || 0)}
                />
              </div>
            </div>
          )}

          <div className="totals-box">
            <div className="totals-row">
              <span>Subtotal</span>
              <span>{formatINR(totals.subtotal)}</span>
            </div>
            {totals.discount > 0 && (
              <div className="totals-row" style={{ color: "var(--veg)" }}>
                <span>Discount</span>
                <span>- {formatINR(totals.discount)}</span>
              </div>
            )}
            <div className="totals-row">
              <span>CGST ({halfGst}%)</span>
              <span>{formatINR(totals.cgst)}</span>
            </div>
            <div className="totals-row">
              <span>SGST ({halfGst}%)</span>
              <span>{formatINR(totals.sgst)}</span>
            </div>
            {totals.roundOff !== 0 && (
              <div className="totals-row">
                <span>Round-off</span>
                <span>
                  {totals.roundOff > 0 ? "+" : "-"}
                  {formatINR(Math.abs(totals.roundOff))}
                </span>
              </div>
            )}
            <div className="totals-row totals-grand">
              <span>Grand Total</span>
              <span>{formatINR(totals.grandTotal)}</span>
            </div>
          </div>

          {targetOrder ? (
            <button
              type="button"
              className="btn btn-dark"
              style={{ width: "100%" }}
              onClick={handleSendAddOnKot}
            >
              Generate Add-On KOT (New Items Only)
            </button>
          ) : (
            <div className="pos-actions">
              <button
                type="button"
                className="btn btn-dark"
                onClick={() => handleCreateTicket("kot")}
              >
                Send KOT (Kitchen)
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => handleCreateTicket("bill")}
              >
                Print GST Bill
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Live Orders & KOT Queue */}
      <div className="pos-card" style={{ marginTop: "1.25rem" }}>
        <div className="pos-card-title" style={{ flexWrap: "wrap" }}>
          <span>Live Orders &amp; Kitchen KOT Queue ({filteredOrders.length})</span>
          <div style={{ display: "flex", gap: "0.45rem", flexWrap: "wrap" }}>
            {multiOrderTables.map((mt) => (
              <button
                key={mt.tableNo}
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => handleCombineTableBill(mt.tableNo)}
              >
                Combine Table {mt.tableNo} ({mt.count} orders) &amp; Bill
              </button>
            ))}
            <button
              type="button"
              className="btn btn-sm btn-outline"
              onClick={() => {
                if (window.confirm("Clear all order & KOT history?")) onClearOrders();
              }}
            >
              Clear History
            </button>
          </div>
        </div>

        <div className="pos-pill-row">
          {(["Active", ...ORDER_STATUS_FLOW, "All"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              className={`pos-pill ${statusFilter === tab ? "active" : ""}`}
              onClick={() => setStatusFilter(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="table-wrap">
          <table className="pos-table">
            <thead>
              <tr>
                <th>Bill &amp; KOTs</th>
                <th>Type / Guest</th>
                <th>Items &amp; Instructions</th>
                <th>Status Flow</th>
                <th>Total &amp; Pay</th>
                <th>KOT &amp; Billing Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ color: "var(--ink-muted)" }}>
                    No orders in this status filter yet.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((o) => {
                  const status: OrderStatus = o.status || "New";
                  const nextStatus = getNextOrderStatus(status);
                  const kotList: KotTicket[] =
                    o.kots && o.kots.length > 0
                      ? o.kots
                      : [
                          {
                            kotNo: o.kotNo,
                            createdAt: o.createdAt,
                            createdAtIso: o.createdAtIso || "",
                            items: o.items,
                            notes: o.notes
                          }
                        ];

                  return (
                    <tr key={o.id}>
                      <td>
                        <strong>{o.billNo}</strong>
                        <div style={{ fontSize: "0.75rem", color: "var(--ink-muted)" }}>
                          {kotList.map((k) => k.kotNo).join(", ")}
                        </div>
                        <div style={{ fontSize: "0.72rem", color: "var(--ink-soft)" }}>
                          {o.createdAt}
                        </div>
                        {o.source === "online" && (
                          <span className="pos-source-pill">Customer Order</span>
                        )}
                      </td>

                      <td>
                        <strong>
                          {o.orderType}
                          {o.orderType === "Dine-In" ? ` (T-${o.tableNo})` : ""}
                        </strong>
                        <div style={{ fontSize: "0.78rem" }}>{o.customerName}</div>
                        {o.customerPhone && (
                          <div style={{ fontSize: "0.74rem", color: "var(--ink-muted)" }}>
                            {o.customerPhone}
                          </div>
                        )}
                        {o.deliveryAddress && (
                          <div style={{ fontSize: "0.72rem", color: "var(--ink-muted)", maxWidth: "180px" }}>
                            {o.deliveryAddress}
                          </div>
                        )}
                      </td>

                      <td>
                        <div className="pos-order-items-list">
                          {o.items.map((it, idx) => (
                            <div key={`${it.id}-${it.portion}-${idx}`}>
                              <span>
                                {it.qty}× {it.name}
                                {it.portion && it.portion !== "Regular"
                                  ? ` (${it.portion})`
                                  : ""}
                              </span>
                              {it.specialInstruction && (
                                <span className="pos-item-note-tag">
                                  {" "}
                                  • {it.specialInstruction}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                        {o.notes && (
                          <div className="pos-order-note-line">Note: {o.notes}</div>
                        )}
                      </td>

                      <td>
                        <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                          <span className={statusBadgeClass(status)}>{status}</span>
                          {nextStatus && (
                            <button
                              type="button"
                              className="btn btn-sm btn-outline"
                              onClick={() => onUpdateOrderStatus(o.id, nextStatus)}
                            >
                              → {nextStatus}
                            </button>
                          )}
                          <select
                            className="pos-select"
                            style={{ fontSize: "0.75rem", padding: "0.25rem 0.4rem" }}
                            value={status}
                            aria-label={`Change status for ${o.billNo}`}
                            onChange={(e) =>
                              onUpdateOrderStatus(o.id, e.target.value as OrderStatus)
                            }
                          >
                            {ORDER_STATUS_FLOW.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>

                      <td>
                        <strong>{formatINR(o.totals.grandTotal)}</strong>
                        {o.paymentMethod && (
                          <div style={{ fontSize: "0.74rem", color: "var(--ink-muted)" }}>
                            {o.paymentMethod}
                          </div>
                        )}
                      </td>

                      <td>
                        <div className="pos-row-actions">
                          {kotList.map((kt) => (
                            <button
                              key={kt.kotNo}
                              type="button"
                              className="btn btn-sm btn-outline"
                              onClick={() =>
                                setPreview({ mode: "kot", order: o, kotTicket: kt })
                              }
                            >
                              Reprint {kt.kotNo}
                            </button>
                          ))}
                          {status !== "Billed/Paid" && (
                            <button
                              type="button"
                              className="btn btn-sm btn-dark"
                              onClick={() => {
                                setTargetOrderId(o.id);
                                setCart([]);
                                setNotes("");
                                window.scrollTo({ top: 0, behavior: "smooth" });
                              }}
                            >
                              + Add Items
                            </button>
                          )}
                          <button
                            type="button"
                            className="btn btn-sm btn-primary"
                            onClick={() => handleFinalBill(o)}
                          >
                            {kotList.length > 1 ? "Final Bill (All KOTs)" : "Final Bill"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {preview && (
        <PrintTicketModal
          mode={preview.mode}
          order={preview.order}
          kotTicket={preview.kotTicket}
          settings={settings}
          onClose={() => setPreview(null)}
        />
      )}
    </>
  );
}
