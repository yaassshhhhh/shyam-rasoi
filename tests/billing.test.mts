import assert from "node:assert/strict";
import test from "node:test";
import QRCode from "qrcode";
import {
  buildWhatsAppBillText,
  buildWhatsAppOrderConfirmationText,
  buildWhatsAppOrderConfirmationUrl,
  calculateOrderTotals,
  formatINR,
  getNextOrderStatus,
  mergeOrderItems,
  safeExternalUrl
} from "../src/lib/billing.ts";
import { groupMenuDishes } from "../src/lib/menuGrouping.ts";
import { DEFAULT_MENU, DEFAULT_OFFERS, DEFAULT_REVIEWS, DEFAULT_SETTINGS } from "../src/data/defaults.ts";

const sampleOffers = [
  {
    id: "off-1",
    badge: "DINE-IN",
    title: "15% Off above 499",
    description: "Test offer",
    code: "SYAM15",
    discountPercent: 15,
    minOrder: 499
  },
  {
    id: "off-2",
    badge: "FLAT",
    title: "Flat 150 off above 999",
    description: "Flat discount",
    code: "FEAST150",
    discountFlat: 150,
    minOrder: 999
  }
];

test("calculates 5% GST split equally into CGST and SGST", () => {
  const res = calculateOrderTotals({
    items: [
      { id: "1", name: "Paneer Tikka", price: 200, qty: 2 },
      { id: "2", name: "Butter Naan", price: 50, qty: 2 }
    ],
    gstPercent: 5
  });
  assert.equal(res.subtotal, 500);
  assert.equal(res.discount, 0);
  assert.equal(res.cgst, 12.5);
  assert.equal(res.sgst, 12.5);
  assert.equal(res.grandTotal, 525);
});

test("applies coupon discount only when minimum order is met", () => {
  const belowMin = calculateOrderTotals({
    items: [{ id: "1", name: "Dal", price: 300, qty: 1 }],
    gstPercent: 5,
    couponCode: "SYAM15",
    offers: sampleOffers
  });
  assert.equal(belowMin.discount, 0);
  assert.equal(belowMin.couponCode, "");

  const aboveMin = calculateOrderTotals({
    items: [{ id: "1", name: "Thali", price: 600, qty: 1 }],
    gstPercent: 5,
    couponCode: "SYAM15",
    offers: sampleOffers
  });
  assert.equal(aboveMin.discount, 90);
  assert.equal(aboveMin.taxable, 510);
  assert.equal(aboveMin.cgst, 12.75);
  assert.equal(aboveMin.sgst, 12.75);
  assert.equal(aboveMin.rawTotal, 535.5);
  assert.equal(aboveMin.roundOff, 0.5);
  assert.equal(aboveMin.grandTotal, 536);
});

test("rounds grand total to nearest rupee for negative round-off", () => {
  // 105 * 1.05 = 110.25 -> rounds down to 110 with roundOff -0.25
  const res = calculateOrderTotals({
    items: [{ id: "1", name: "Roti", portion: "Regular", price: 105, qty: 1 }],
    gstPercent: 5
  });
  assert.equal(res.cgst, 2.63);
  assert.equal(res.sgst, 2.63);
  assert.equal(res.rawTotal, 110.26);
  assert.equal(res.roundOff, -0.26);
  assert.equal(res.grandTotal, 110);
});

test("merges KOT items by dish + portion + special instruction", () => {
  const merged = mergeOrderItems(
    [{ id: "1", name: "Dal Makhani", portion: "Half", price: 160, qty: 1 }],
    [
      { id: "1", name: "Dal Makhani", portion: "Half", price: 160, qty: 2 },
      { id: "1", name: "Dal Makhani", portion: "Full", price: 250, qty: 1 },
      {
        id: "1",
        name: "Dal Makhani",
        portion: "Half",
        price: 160,
        qty: 1,
        specialInstruction: "Jain - no onion garlic"
      }
    ]
  );
  assert.equal(merged.length, 3);
  assert.equal(merged[0].qty, 3);
  assert.equal(merged[1].portion, "Full");
  assert.equal(merged[2].specialInstruction, "Jain - no onion garlic");
});

test("follows POS order status progression", () => {
  assert.equal(getNextOrderStatus("New"), "Preparing");
  assert.equal(getNextOrderStatus("Preparing"), "Ready");
  assert.equal(getNextOrderStatus("Ready"), "Served/Delivered");
  assert.equal(getNextOrderStatus("Served/Delivered"), "Billed/Paid");
  assert.equal(getNextOrderStatus("Billed/Paid"), null);
});

test("formats WhatsApp bill text with GST breakup and footer", () => {
  const totals = calculateOrderTotals({
    items: [{ id: "1", name: "Kadhai Paneer", portion: "Half", price: 210, qty: 1 }],
    gstPercent: 5
  });
  const text = buildWhatsAppBillText(
    {
      id: "ord-1",
      kotNo: "KOT-001",
      billNo: "SR-1001",
      createdAt: "16 Dec 2026, 3:55 pm",
      orderType: "Dine-In",
      tableNo: "4",
      waiterName: "Self Order",
      customerName: "Rahul",
      paymentMethod: "UPI",
      status: "New",
      notes: "",
      items: [{ id: "1", name: "Kadhai Paneer", portion: "Half", price: 210, qty: 1 }],
      totals
    },
    DEFAULT_SETTINGS
  );
  assert.ok(text.includes("SR-1001"));
  assert.ok(text.includes("Kadhai Paneer (Half)"));
  assert.ok(text.includes("CGST (2.5%)"));
  assert.ok(text.includes("SGST (2.5%)"));
  assert.ok(text.includes("Thank you, visit again!"));
});

test("sanitizes unsafe external URLs", () => {
  assert.equal(safeExternalUrl("javascript:alert(1)"), "https://www.zomato.com/");
  assert.equal(
    safeExternalUrl("https://www.swiggy.com/city/jaipur/syam-rasoi"),
    "https://www.swiggy.com/city/jaipur/syam-rasoi"
  );
});

test("formats INR currency cleanly", () => {
  assert.equal(formatINR(1250), "₹1,250");
});

test("generates valid SVG QR code for table menu URL", async () => {
  const svg = await QRCode.toString("https://syamrasoi.in/menu?table=4", { type: "svg" });
  assert.ok(svg.startsWith("<svg"));
  assert.ok(svg.includes("</svg>"));
});

test("groups Quarter, Half, and Full portions into one dish entry", () => {
  const grouped = groupMenuDishes([
    {
      id: "3",
      name: "Dal Makhani - Full",
      category: "Dal & Sabzi",
      price: 250,
      description: "Creamy dal",
      image: "/images/dal-makhani.jpg",
      bestseller: true,
      available: true,
      jainAvailable: true
    },
    {
      id: "1",
      name: "Dal Makhani - Quarter",
      category: "Dal & Sabzi",
      price: 130,
      description: "Creamy dal",
      image: "/images/dal-makhani.jpg",
      bestseller: true,
      available: true,
      jainAvailable: true
    },
    {
      id: "2",
      name: "Dal Makhani - Half",
      category: "Dal & Sabzi",
      price: 160,
      description: "Creamy dal",
      image: "/images/dal-makhani.jpg",
      bestseller: true,
      available: true,
      jainAvailable: true
    },
    {
      id: "4",
      name: "Garlic Naan",
      category: "Breads & Rotis",
      price: 60,
      description: "Fresh naan",
      image: "/images/garlic-naan.jpg",
      bestseller: true,
      available: true,
      jainAvailable: false
    }
  ]);

  assert.equal(grouped.length, 2);
  assert.equal(grouped[0].name, "Dal Makhani");
  assert.deepEqual(
    grouped[0].variants.map((v) => `${v.label}:${v.price}`),
    ["Quarter:130", "Half:160", "Full:250"]
  );
  assert.equal(grouped[1].name, "Garlic Naan");
  assert.equal(grouped[1].variants[0].price, 60);
});


test("59 grouped dishes each have unique WebP image and unique description", () => {
  const grouped = groupMenuDishes(DEFAULT_MENU);
  assert.equal(grouped.length, 59);

  const uniqueImages = new Set(grouped.map((d) => d.image));
  const uniqueDescriptions = new Set(grouped.map((d) => d.description));
  assert.equal(uniqueImages.size, 59);
  assert.equal(uniqueDescriptions.size, 59);

  for (const dish of grouped) {
    assert.ok(dish.image.startsWith("/images/dishes/") && dish.image.endsWith(".webp"));
  }

  assert.equal(DEFAULT_SETTINGS.name, "Shyam Rasoi");
  assert.ok(DEFAULT_OFFERS.some((o) => o.code === "SHYAM15"));
  assert.ok(!DEFAULT_OFFERS.some((o) => o.code === "SYAM15"));
  assert.equal(DEFAULT_REVIEWS.length, 6);
});

test("builds customer WhatsApp order confirmation message with 30-45 min ETA", () => {
  const totals = calculateOrderTotals({
    items: [{ id: "1", name: "Shahi Paneer", portion: "Half", price: 210, qty: 1 }],
    gstPercent: 5
  });
  const order = {
    id: "ord-wa-1",
    kotNo: "KOT-010",
    billNo: "SR-1010",
    createdAt: "16 Dec 2026, 5:35 pm",
    orderType: "Home Delivery" as const,
    tableNo: "Home Delivery",
    waiterName: "Self Order",
    customerName: "Aman",
    customerPhone: "9876543210",
    deliveryAddress: "Main Sagarpur",
    paymentMethod: "UPI" as const,
    status: "New" as const,
    notes: "",
    items: [{ id: "1", name: "Shahi Paneer", portion: "Half", price: 210, qty: 1 }],
    totals
  };

  const text = buildWhatsAppOrderConfirmationText(order, DEFAULT_SETTINGS);
  assert.ok(
    text.includes(
      "Thank you for ordering from Shyam Rasoi. Aapka order deliver hone mein lagbhag 30-45 minutes lagenge."
    )
  );
  const url = buildWhatsAppOrderConfirmationUrl(order, DEFAULT_SETTINGS);
  assert.ok(url.startsWith("https://wa.me/919876543210?text="));
});
