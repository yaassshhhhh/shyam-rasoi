import type {
  Offer,
  OrderLineItem,
  OrderRecord,
  OrderStatus,
  OrderTotals,
  RestaurantSettings
} from "@/types/restaurant";

/** Round currency reliably to 2 decimal places */
export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return "₹" + safe.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

export interface CalculateTotalsInput {
  items: OrderLineItem[];
  gstPercent: number;
  couponCode?: string;
  offers?: Offer[];
  manualDiscountPercent?: number;
}

/**
 * Pure GST & discount calculator for customer checkout & POS billing.
 * Splits total GST equally into CGST and SGST, and rounds Grand Total to nearest rupee.
 */
export function calculateOrderTotals({
  items,
  gstPercent,
  couponCode = "",
  offers = [],
  manualDiscountPercent = 0
}: CalculateTotalsInput): OrderTotals {
  const subtotal = roundCurrency(
    items.reduce(
      (sum, item) => sum + Math.max(0, Number(item.price) || 0) * Math.max(0, Number(item.qty) || 0),
      0
    )
  );

  let discount = 0;
  const normalizedCode = couponCode.trim().toUpperCase();
  const matchedOffer = normalizedCode
    ? offers.find((o) => o.code.toUpperCase() === normalizedCode)
    : undefined;
  if (matchedOffer && subtotal >= (matchedOffer.minOrder || 0)) {
    if (matchedOffer.discountPercent) {
      discount += (subtotal * matchedOffer.discountPercent) / 100;
    }
    if (matchedOffer.discountFlat) {
      discount += matchedOffer.discountFlat;
    }
  }

  const clampedManual = Math.max(0, Math.min(50, Number(manualDiscountPercent) || 0));
  if (clampedManual > 0) {
    discount += (subtotal * clampedManual) / 100;
  }

  discount = Math.min(subtotal, roundCurrency(discount));
  const taxable = Math.max(0, roundCurrency(subtotal - discount));

  const safeGstRate = Math.max(0, Math.min(28, Number(gstPercent) || 0));
  const halfRate = safeGstRate / 2;
  const cgst = roundCurrency((taxable * halfRate) / 100);
  const sgst = roundCurrency((taxable * halfRate) / 100);
  const rawTotal = roundCurrency(taxable + cgst + sgst);
  const grandTotal = Math.round(rawTotal);
  const roundOff = roundCurrency(grandTotal - rawTotal);

  return {
    subtotal,
    discount,
    taxable,
    gstRate: safeGstRate,
    cgst,
    sgst,
    rawTotal,
    roundOff,
    grandTotal,
    couponCode: matchedOffer && subtotal >= (matchedOffer.minOrder || 0) ? matchedOffer.code : ""
  };
}

/** Merge new KOT items into existing order items for final combined billing */
export function mergeOrderItems(
  existing: OrderLineItem[],
  additions: OrderLineItem[]
): OrderLineItem[] {
  const merged = existing.map((item) => ({ ...item }));
  for (const add of additions) {
    const portion = (add.portion || "Regular").trim();
    const note = (add.specialInstruction || "").trim();
    const idx = merged.findIndex(
      (it) =>
        it.id === add.id &&
        (it.portion || "Regular").trim() === portion &&
        (it.specialInstruction || "").trim() === note
    );
    if (idx >= 0) {
      merged[idx] = { ...merged[idx], qty: merged[idx].qty + add.qty };
    } else {
      merged.push({ ...add, portion });
    }
  }
  return merged;
}

export const ORDER_STATUS_FLOW: OrderStatus[] = [
  "New",
  "Preparing",
  "Ready",
  "Served/Delivered",
  "Billed/Paid"
];

export function getNextOrderStatus(current?: OrderStatus): OrderStatus | null {
  const status = current || "New";
  const idx = ORDER_STATUS_FLOW.indexOf(status);
  if (idx < 0 || idx >= ORDER_STATUS_FLOW.length - 1) return null;
  return ORDER_STATUS_FLOW[idx + 1];
}

export function getLocalDateKey(isoOrDate?: string): string {
  const d = isoOrDate ? new Date(isoOrDate) : new Date();
  if (Number.isNaN(d.getTime())) return "";
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export function isOrderFromToday(order: OrderRecord): boolean {
  const todayKey = getLocalDateKey();
  if (order.createdAtIso) {
    return getLocalDateKey(order.createdAtIso) === todayKey;
  }
  const parsed = new Date(order.createdAt);
  if (!Number.isNaN(parsed.getTime())) {
    return getLocalDateKey(parsed.toISOString()) === todayKey;
  }
  return false;
}

export function normalizeIndianPhone(phone?: string): string {
  const digits = (phone || "").replace(/\D/g, "");
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith("0")) return `91${digits.slice(1)}`;
  if (digits.length === 12 && digits.startsWith("91")) return digits;
  return digits;
}

export function buildWhatsAppBillText(
  order: OrderRecord,
  settings: RestaurantSettings
): string {
  const halfGst = (order.totals.gstRate / 2).toFixed(2).replace(/\.?0+$/, "");
  const roundOff = order.totals.roundOff ?? 0;
  const lines: string[] = [
    `*${settings.name}* (100% Pure Veg)`,
    settings.address,
    `Ph: ${settings.phone} | FSSAI: ${settings.fssai}`,
    `--------------------------------`,
    `*TAX INVOICE: ${order.billNo}*`,
    `Date: ${order.createdAt}`,
    `Order: ${order.orderType}${order.orderType === "Dine-In" ? ` (Table ${order.tableNo})` : ""}`,
    `Customer: ${order.customerName}${order.customerPhone ? ` (${order.customerPhone})` : ""}`
  ];

  if (order.deliveryAddress) {
    lines.push(`Address: ${order.deliveryAddress}`);
  }
  if (order.paymentMethod) {
    lines.push(`Payment: ${order.paymentMethod}`);
  }

  lines.push(`--------------------------------`);
  for (const item of order.items) {
    const portionText =
      item.portion && item.portion !== "Regular" ? ` (${item.portion})` : "";
    lines.push(
      `${item.qty}x ${item.name}${portionText} — ${formatINR(item.price * item.qty)}`
    );
  }
  lines.push(`--------------------------------`);
  lines.push(`Subtotal: ${formatINR(order.totals.subtotal)}`);
  if (order.totals.discount > 0) {
    lines.push(`Discount: -${formatINR(order.totals.discount)}`);
  }
  lines.push(`CGST (${halfGst}%): ${formatINR(order.totals.cgst)}`);
  lines.push(`SGST (${halfGst}%): ${formatINR(order.totals.sgst)}`);
  if (roundOff !== 0) {
    lines.push(
      `Round-off: ${roundOff > 0 ? "+" : "-"}${formatINR(Math.abs(roundOff))}`
    );
  }
  lines.push(`*Grand Total: ${formatINR(order.totals.grandTotal)}*`);
  lines.push(`--------------------------------`);
  lines.push(`Thank you, visit again!`);
  return lines.join("\n");
}

function buildWhatsAppUrl(messageText: string, phone?: string): string {
  const text = encodeURIComponent(messageText);
  const normalized = normalizeIndianPhone(phone);
  if (normalized.length >= 10) {
    return `https://wa.me/${normalized}?text=${text}`;
  }
  return `https://wa.me/?text=${text}`;
}

export function buildWhatsAppOrderConfirmationText(
  order: OrderRecord,
  settings: RestaurantSettings
): string {
  const brand = settings.name || "Shyam Rasoi";
  const itemsSummary = order.items
    .map((item) => {
      const portionText =
        item.portion && item.portion !== "Regular" ? ` (${item.portion})` : "";
      return `${item.qty}x ${item.name}${portionText}`;
    })
    .join(", ");

  const lines: string[] = [
    `Thank you for ordering from ${brand}. Aapka order deliver hone mein lagbhag 30-45 minutes lagenge.`,
    ``,
    `Order No: *${order.billNo}* (${order.orderType})`,
    `Items: ${itemsSummary}`,
    `Grand Total: *${formatINR(order.totals.grandTotal)}* (${order.paymentMethod || "Pay on Delivery"})`
  ];
  if (order.deliveryAddress) {
    lines.push(`Delivery Address: ${order.deliveryAddress}`);
  }
  return lines.join("\n");
}

export function buildWhatsAppOrderConfirmationUrl(
  order: OrderRecord,
  settings: RestaurantSettings,
  overridePhone?: string
): string {
  return buildWhatsAppUrl(
    buildWhatsAppOrderConfirmationText(order, settings),
    overridePhone || order.customerPhone
  );
}

export function buildWhatsAppShareUrl(
  order: OrderRecord,
  settings: RestaurantSettings,
  overridePhone?: string
): string {
  return buildWhatsAppUrl(
    buildWhatsAppBillText(order, settings),
    overridePhone || order.customerPhone
  );
}

/** Prevent javascript: or malformed URLs in external Zomato/Swiggy links */
export function safeExternalUrl(url: string, fallback = "https://www.zomato.com/"): string {
  const trimmed = (url || "").trim();
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return fallback;
}
