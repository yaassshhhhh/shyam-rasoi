"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  CheckCircle2,
  ExternalLink,
  MessageCircle,
  Minus,
  Plus,
  Printer,
  ShoppingBag,
  Trash2,
  X
} from "lucide-react";
import {
  buildWhatsAppOrderConfirmationText,
  buildWhatsAppOrderConfirmationUrl,
  buildWhatsAppShareUrl,
  calculateOrderTotals,
  formatINR
} from "@/lib/billing";
import { syamStorage } from "@/lib/storage";
import type {
  CartItem,
  Offer,
  OrderLineItem,
  OrderRecord,
  OrderType,
  PaymentMethod,
  RestaurantSettings
} from "@/types/restaurant";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: CartItem[];
  offers: Offer[];
  settings: RestaurantSettings;
  defaultTableNo?: string | null;
  onUpdateQty: (key: string, delta: number) => void;
  onUpdateInstruction: (key: string, note: string) => void;
  onRemoveItem: (key: string) => void;
  onClearCart: () => void;
  onPlaceOrder: (order: OrderRecord) => void;
  onOpenTicket?: (order: OrderRecord, mode: "bill" | "kot") => void;
}

const QUICK_INSTRUCTIONS = [
  "Less spicy",
  "Jain - no onion garlic",
  "Extra butter"
];

export function CartDrawer({
  open,
  onClose,
  cart,
  offers,
  settings,
  defaultTableNo,
  onUpdateQty,
  onUpdateInstruction,
  onRemoveItem,
  onClearCart,
  onPlaceOrder,
  onOpenTicket
}: CartDrawerProps) {
  const [orderType, setOrderType] = useState<OrderType>(
    defaultTableNo ? "Dine-In" : "Dine-In"
  );
  const [tableNo, setTableNo] = useState(defaultTableNo || "1");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("UPI");
  const [couponCode, setCouponCode] = useState("");
  const [kitchenNotes, setKitchenNotes] = useState("");
  const [formError, setFormError] = useState("");
  const [placedOrder, setPlacedOrder] = useState<OrderRecord | null>(null);
  const [waConfirmPhone, setWaConfirmPhone] = useState("");

  useEffect(() => {
    if (defaultTableNo) {
      setOrderType("Dine-In");
      setTableNo(defaultTableNo);
    }
  }, [defaultTableNo]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  // Reset confirmation view if user adds new items to cart after placing an order
  useEffect(() => {
    if (cart.length > 0 && placedOrder) {
      setPlacedOrder(null);
    }
  }, [cart.length, placedOrder]);

  const lineItems: OrderLineItem[] = useMemo(
    () =>
      cart.map((c) => ({
        id: c.id,
        name: c.name,
        portion: c.portion,
        price: c.price,
        qty: c.qty,
        specialInstruction: c.specialInstruction?.trim() || undefined
      })),
    [cart]
  );

  const totals = useMemo(
    () =>
      calculateOrderTotals({
        items: lineItems,
        gstPercent: settings.gstPercent,
        couponCode,
        offers
      }),
    [lineItems, settings.gstPercent, couponCode, offers]
  );

  const halfGst = (totals.gstRate / 2).toFixed(2).replace(/\.?0+$/, "");
  const totalItemCount = cart.reduce((sum, item) => sum + item.qty, 0);

  const appendQuickInstruction = (item: CartItem, chip: string) => {
    const current = (item.specialInstruction || "").trim();
    if (current.toLowerCase().includes(chip.toLowerCase())) return;
    const next = current ? `${current}, ${chip}` : chip;
    onUpdateInstruction(item.key, next);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (cart.length === 0) {
      setFormError("Please add at least one dish to place an order.");
      return;
    }

    if (orderType === "Dine-In" && !tableNo.trim()) {
      setFormError("Please enter or select your Table Number.");
      return;
    }

    const cleanPhone = customerPhone.replace(/\D/g, "");
    if (orderType === "Takeaway") {
      if (!customerName.trim()) {
        setFormError("Please enter your name for Takeaway pickup.");
        return;
      }
      if (cleanPhone.length < 10) {
        setFormError("Please enter a valid 10-digit phone number.");
        return;
      }
    }

    if (orderType === "Home Delivery") {
      if (!customerName.trim()) {
        setFormError("Please enter your name for Home Delivery.");
        return;
      }
      if (cleanPhone.length < 10) {
        setFormError("Please enter a valid 10-digit phone number.");
        return;
      }
      if (deliveryAddress.trim().length < 6) {
        setFormError("Please enter your complete delivery address.");
        return;
      }
    }

    const now = new Date();
    const nowIso = now.toISOString();
    const createdAt = now.toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short"
    });
    const nums = syamStorage.nextOrderNumbers();

    const taggedItems: OrderLineItem[] = lineItems.map((it) => ({
      ...it,
      kotNo: nums.kotNo
    }));

    const order: OrderRecord = {
      id: `ord-${Date.now().toString(36)}`,
      kotNo: nums.kotNo,
      kots: [
        {
          kotNo: nums.kotNo,
          createdAt,
          createdAtIso: nowIso,
          items: taggedItems,
          notes: kitchenNotes.trim() || undefined
        }
      ],
      billNo: nums.billNo,
      createdAt,
      createdAtIso: nowIso,
      updatedAtIso: nowIso,
      orderType,
      tableNo: orderType === "Dine-In" ? tableNo.trim() : orderType,
      waiterName: "Self Order",
      customerName: customerName.trim() || (orderType === "Dine-In" ? `Table ${tableNo.trim()} Guest` : "Guest"),
      customerPhone: customerPhone.trim() || undefined,
      deliveryAddress: orderType === "Home Delivery" ? deliveryAddress.trim() : undefined,
      paymentMethod,
      status: "New",
      notes: kitchenNotes.trim(),
      items: taggedItems,
      totals,
      source: "online"
    };

    onPlaceOrder(order);
    onClearCart();
    setPlacedOrder(order);
    setWaConfirmPhone(order.customerPhone || "");

    if (cleanPhone.length >= 10) {
      const waUrl = buildWhatsAppOrderConfirmationUrl(order, settings);
      window.open(waUrl, "_blank", "noopener,noreferrer");
    }
  };

  if (!open) return null;

  return (
    <div
      className="cart-drawer-backdrop no-print"
      role="dialog"
      aria-modal="true"
      aria-label="Order Cart and Checkout"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="cart-drawer">
        <div className="cart-drawer-header">
          <div className="cart-drawer-title">
            <ShoppingBag size={18} aria-hidden="true" />
            <span>
              {placedOrder
                ? `Order Confirmed • ${placedOrder.billNo}`
                : `Your Cart (${totalItemCount})`}
            </span>
          </div>
          <button
            type="button"
            className="cart-drawer-close"
            onClick={onClose}
            aria-label="Close cart drawer"
          >
            <X size={18} />
          </button>
        </div>

        <div className="cart-drawer-body">
          {placedOrder ? (
            <div className="order-success-box">
              <div className="order-success-badge">
                <CheckCircle2 size={28} aria-hidden="true" />
                <div>
                  <h3>Order Sent to Kitchen!</h3>
                  <p>
                    Bill <strong>{placedOrder.billNo}</strong> • KOT{" "}
                    <strong>{placedOrder.kotNo}</strong>
                  </p>
                </div>
              </div>

              <div className="order-success-meta">
                <div>
                  <span>Order Type</span>
                  <strong>
                    {placedOrder.orderType}
                    {placedOrder.orderType === "Dine-In"
                      ? ` • Table ${placedOrder.tableNo}`
                      : ""}
                  </strong>
                </div>
                <div>
                  <span>Status</span>
                  <strong className="status-pill-inline">{placedOrder.status}</strong>
                </div>
                <div>
                  <span>Payment Recorded</span>
                  <strong>{placedOrder.paymentMethod}</strong>
                </div>
                <div>
                  <span>Grand Total (incl. GST)</span>
                  <strong className="gold-text">
                    {formatINR(placedOrder.totals.grandTotal)}
                  </strong>
                </div>
              </div>

              <div className="order-success-items">
                <div className="eyebrow" style={{ marginBottom: "0.45rem" }}>
                  Ordered Items
                </div>
                {placedOrder.items.map((it, idx) => (
                  <div key={`${it.id}-${it.portion}-${idx}`} className="order-success-line">
                    <div>
                      <strong>
                        {it.qty}× {it.name}
                      </strong>
                      {it.portion && it.portion !== "Regular" && (
                        <span className="cart-portion-badge">{it.portion}</span>
                      )}
                      {it.specialInstruction && (
                        <div className="cart-note-preview">
                          Note: {it.specialInstruction}
                        </div>
                      )}
                    </div>
                    <span>{formatINR(it.price * it.qty)}</span>
                  </div>
                ))}
              </div>

              <div className="order-whatsapp-confirm-card">
                <div className="order-whatsapp-head">
                  <MessageCircle size={16} aria-hidden="true" />
                  <span>Customer WhatsApp Update</span>
                </div>
                <p className="order-whatsapp-preview">
                  {buildWhatsAppOrderConfirmationText(placedOrder, settings).split("\n")[0]}
                </p>
                {!placedOrder.customerPhone && (
                  <input
                    type="tel"
                    className="cart-input"
                    value={waConfirmPhone}
                    onChange={(e) => setWaConfirmPhone(e.target.value)}
                    placeholder="Enter customer WhatsApp number (10 digits)"
                    aria-label="Customer WhatsApp number"
                    style={{ marginBottom: "0.55rem" }}
                  />
                )}
                <a
                  href={buildWhatsAppOrderConfirmationUrl(
                    placedOrder,
                    settings,
                    waConfirmPhone || undefined
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cart-whatsapp-btn"
                >
                  <MessageCircle size={16} aria-hidden="true" />
                  Send Order Update on WhatsApp
                </a>
              </div>

              <div className="order-success-actions">
                <button
                  type="button"
                  className="edem-btn-primary"
                  style={{ width: "100%", justifyContent: "center" }}
                  onClick={() => onOpenTicket?.(placedOrder, "bill")}
                >
                  <Printer size={16} aria-hidden="true" />
                  View / Print GST Bill
                </button>

                <div className="order-success-row">
                  <button
                    type="button"
                    className="edem-btn-subtle-outline"
                    onClick={() => onOpenTicket?.(placedOrder, "kot")}
                  >
                    <Printer size={15} aria-hidden="true" />
                    Print KOT
                  </button>
                  <Link
                    href={`/bill?id=${encodeURIComponent(placedOrder.id)}`}
                    className="edem-btn-subtle-outline"
                    onClick={onClose}
                  >
                    <ExternalLink size={15} aria-hidden="true" />
                    Bill Page
                  </Link>
                </div>

                <a
                  href={buildWhatsAppShareUrl(
                    placedOrder,
                    settings,
                    waConfirmPhone || undefined
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="edem-btn-subtle-outline"
                  style={{ width: "100%", justifyContent: "center" }}
                >
                  <MessageCircle size={15} aria-hidden="true" />
                  Share Detailed GST Bill on WhatsApp
                </a>

                <button
                  type="button"
                  className="edem-btn-outline"
                  style={{ width: "100%", justifyContent: "center" }}
                  onClick={() => {
                    setPlacedOrder(null);
                    onClose();
                  }}
                >
                  Continue Browsing Menu
                </button>
              </div>
            </div>
          ) : cart.length === 0 ? (
            <div className="cart-empty-state">
              <ShoppingBag size={42} strokeWidth={1.5} aria-hidden="true" />
              <h3>Your cart is empty</h3>
              <p>
                Add pure veg curries, dals, tandoori breads, or combos from the menu to start your order.
              </p>
              <button
                type="button"
                className="edem-btn-primary"
                onClick={onClose}
              >
                Explore Menu
              </button>
            </div>
          ) : (
            <form id="checkoutForm" onSubmit={handleSubmit} className="cart-checkout-flow">
              {/* Cart Items */}
              <div className="cart-items-section">
                <div className="cart-section-head">
                  <span>Items ({totalItemCount})</span>
                  <button
                    type="button"
                    className="cart-clear-btn"
                    onClick={onClearCart}
                  >
                    Clear All
                  </button>
                </div>

                <div className="cart-drawer-items">
                  {cart.map((item) => (
                    <div key={item.key} className="cart-item-card">
                      <div className="cart-item-top">
                        <div className="cart-item-info">
                          <div className="cart-item-title-row">
                            <span className="veg-mark" aria-hidden="true" />
                            <strong>{item.name}</strong>
                          </div>
                          <div className="cart-item-meta">
                            <span className="cart-portion-badge">{item.portion}</span>
                            <span>{formatINR(item.price)} each</span>
                          </div>
                        </div>

                        <div className="cart-item-right">
                          <div className="cart-qty-stepper" aria-label={`Quantity for ${item.name}`}>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, -1)}
                              aria-label="Decrease quantity"
                            >
                              <Minus size={13} />
                            </button>
                            <span>{item.qty}</span>
                            <button
                              type="button"
                              onClick={() => onUpdateQty(item.key, 1)}
                              aria-label="Increase quantity"
                            >
                              <Plus size={13} />
                            </button>
                          </div>
                          <div className="cart-line-price-row">
                            <strong>{formatINR(item.price * item.qty)}</strong>
                            <button
                              type="button"
                              className="cart-remove-btn"
                              onClick={() => onRemoveItem(item.key)}
                              aria-label={`Remove ${item.name}`}
                              title="Remove item"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="cart-instruction-box">
                        <input
                          type="text"
                          className="cart-instruction-input"
                          value={item.specialInstruction || ""}
                          onChange={(e) => onUpdateInstruction(item.key, e.target.value)}
                          placeholder='Special instruction ("less spicy", "Jain - no onion garlic")'
                          aria-label={`Special instruction for ${item.name}`}
                        />
                        <div className="cart-instruction-chips">
                          {QUICK_INSTRUCTIONS.map((chip) => {
                            if (chip.startsWith("Jain") && item.jainAvailable === false) {
                              // Still allow user to request Jain note, or keep available
                            }
                            const active = (item.specialInstruction || "")
                              .toLowerCase()
                              .includes(chip.toLowerCase());
                            return (
                              <button
                                key={chip}
                                type="button"
                                className={`cart-chip ${active ? "active" : ""}`}
                                onClick={() => appendQuickInstruction(item, chip)}
                              >
                                + {chip}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Coupon Selector */}
              <div className="cart-checkout-card">
                <label htmlFor="drawerCoupon" className="cart-field-label">
                  Apply Offer / Coupon
                </label>
                <select
                  id="drawerCoupon"
                  className="cart-input"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                >
                  <option value="">No Coupon Applied</option>
                  {offers.map((off) => (
                    <option key={off.id} value={off.code}>
                      {off.code} — {off.title} (Min {formatINR(off.minOrder)})
                    </option>
                  ))}
                </select>
                {couponCode && totals.discount === 0 && (
                  <p className="cart-hint-warn">
                    Add more items to meet the minimum order for {couponCode}.
                  </p>
                )}
              </div>

              {/* Order Type & Customer Details */}
              <div className="cart-checkout-card">
                <div className="cart-field-label">Order Type</div>
                <div className="cart-toggle-3" role="tablist" aria-label="Order type">
                  {(["Dine-In", "Takeaway", "Home Delivery"] as const).map((type) => (
                    <button
                      key={type}
                      type="button"
                      role="tab"
                      aria-selected={orderType === type}
                      className={`cart-toggle-btn ${orderType === type ? "active" : ""}`}
                      onClick={() => {
                        setOrderType(type);
                        setFormError("");
                      }}
                    >
                      {type}
                    </button>
                  ))}
                </div>

                {orderType === "Dine-In" && (
                  <div className="cart-fields-stack">
                    <div>
                      <label htmlFor="checkoutTableNo" className="cart-field-label">
                        Table Number <span className="req-star">*</span>
                      </label>
                      <select
                        id="checkoutTableNo"
                        className="cart-input"
                        value={tableNo}
                        onChange={(e) => setTableNo(e.target.value)}
                        required
                      >
                        {Array.from({ length: 12 }, (_, idx) => String(idx + 1)).map(
                          (num) => (
                            <option key={num} value={num}>
                              Table {num}
                            </option>
                          )
                        )}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="checkoutDineName" className="cart-field-label">
                        Customer Name (Optional)
                      </label>
                      <input
                        id="checkoutDineName"
                        type="text"
                        className="cart-input"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Guest name"
                      />
                    </div>
                    <div>
                      <label htmlFor="checkoutDinePhone" className="cart-field-label">
                        WhatsApp Number (Optional)
                      </label>
                      <input
                        id="checkoutDinePhone"
                        type="tel"
                        className="cart-input"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="10-digit WhatsApp number for order update"
                      />
                    </div>
                  </div>
                )}

                {orderType === "Takeaway" && (
                  <div className="cart-fields-stack">
                    <div>
                      <label htmlFor="checkoutTakeName" className="cart-field-label">
                        Full Name <span className="req-star">*</span>
                      </label>
                      <input
                        id="checkoutTakeName"
                        type="text"
                        className="cart-input"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Your name for pickup"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="checkoutTakePhone" className="cart-field-label">
                        Phone Number <span className="req-star">*</span>
                      </label>
                      <input
                        id="checkoutTakePhone"
                        type="tel"
                        className="cart-input"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="10-digit mobile number"
                        required
                      />
                    </div>
                  </div>
                )}

                {orderType === "Home Delivery" && (
                  <div className="cart-fields-stack">
                    <div>
                      <label htmlFor="checkoutDelName" className="cart-field-label">
                        Full Name <span className="req-star">*</span>
                      </label>
                      <input
                        id="checkoutDelName"
                        type="text"
                        className="cart-input"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Receiver's name"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="checkoutDelPhone" className="cart-field-label">
                        Phone Number <span className="req-star">*</span>
                      </label>
                      <input
                        id="checkoutDelPhone"
                        type="tel"
                        className="cart-input"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="10-digit mobile number"
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="checkoutDelAddr" className="cart-field-label">
                        Full Delivery Address <span className="req-star">*</span>
                      </label>
                      <textarea
                        id="checkoutDelAddr"
                        rows={2}
                        className="cart-input"
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        placeholder="House/Flat No, Street, Landmark, Sagarpur / Palam..."
                        required
                      />
                    </div>
                  </div>
                )}

                <div style={{ marginTop: "0.75rem" }}>
                  <label htmlFor="checkoutKitchenNote" className="cart-field-label">
                    Overall Kitchen Note (Optional)
                  </label>
                  <input
                    id="checkoutKitchenNote"
                    type="text"
                    className="cart-input"
                    value={kitchenNotes}
                    onChange={(e) => setKitchenNotes(e.target.value)}
                    placeholder="e.g. Pack chutney separately, ring bell"
                  />
                </div>
              </div>

              {/* Payment Method */}
              <div className="cart-checkout-card">
                <div className="cart-field-label">Payment Method (Pay at Counter / Delivery)</div>
                <div className="cart-toggle-3" role="radiogroup" aria-label="Payment method">
                  {(["Cash", "UPI", "Card"] as const).map((method) => (
                    <button
                      key={method}
                      type="button"
                      role="radio"
                      aria-checked={paymentMethod === method}
                      className={`cart-toggle-btn ${paymentMethod === method ? "active" : ""}`}
                      onClick={() => setPaymentMethod(method)}
                    >
                      {method}
                    </button>
                  ))}
                </div>
              </div>

              {/* GST Breakdown */}
              <div className="cart-totals-card">
                <div className="cart-total-row">
                  <span>Subtotal</span>
                  <span>{formatINR(totals.subtotal)}</span>
                </div>
                {totals.discount > 0 && (
                  <div className="cart-total-row discount">
                    <span>Discount ({totals.couponCode})</span>
                    <span>- {formatINR(totals.discount)}</span>
                  </div>
                )}
                <div className="cart-total-row">
                  <span>CGST ({halfGst}%)</span>
                  <span>{formatINR(totals.cgst)}</span>
                </div>
                <div className="cart-total-row">
                  <span>SGST ({halfGst}%)</span>
                  <span>{formatINR(totals.sgst)}</span>
                </div>
                {totals.roundOff !== 0 && (
                  <div className="cart-total-row">
                    <span>Round-off</span>
                    <span>
                      {totals.roundOff > 0 ? "+" : "-"}
                      {formatINR(Math.abs(totals.roundOff))}
                    </span>
                  </div>
                )}
                <div className="cart-total-row grand">
                  <span>Grand Total</span>
                  <span>{formatINR(totals.grandTotal)}</span>
                </div>
              </div>

              {formError && (
                <div className="cart-error-banner" role="alert">
                  {formError}
                </div>
              )}
            </form>
          )}
        </div>

        {!placedOrder && cart.length > 0 && (
          <div className="cart-drawer-footer">
            <button
              type="submit"
              form="checkoutForm"
              className="cart-place-order-btn"
            >
              <span>Place Order</span>
              <strong>{formatINR(totals.grandTotal)}</strong>
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
