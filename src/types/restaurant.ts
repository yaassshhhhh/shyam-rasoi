export interface RestaurantSettings {
  name: string;
  tagline: string;
  heroHeadline: string;
  heroSubtext: string;
  heroVideoUrl: string;
  phone: string;
  address: string;
  hours: string;
  gstin: string;
  gstPercent: number;
  zomatoUrl: string;
  swiggyUrl: string;
  instagramUrl: string;
  logoUrl: string;
  domain: string;
  fssai: string;
}

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  image: string;
  bestseller: boolean;
  available: boolean;
  jainAvailable: boolean;
  rating?: number;
  reviewsCount?: number;
}

export interface Offer {
  id: string;
  badge: string;
  title: string;
  description: string;
  code: string;
  validity?: string;
  terms?: string;
  discountPercent?: number;
  discountFlat?: number;
  minOrder: number;
}

export interface ReviewItem {
  id: string;
  author: string;
  area: string;
  rating: number;
  text: string;
}

export interface GalleryItem {
  src: string;
  caption: string;
}

export type OrderType = "Dine-In" | "Takeaway" | "Home Delivery";

export type PaymentMethod = "Cash" | "UPI" | "Card";

export type OrderStatus =
  | "New"
  | "Preparing"
  | "Ready"
  | "Served/Delivered"
  | "Billed/Paid";

export interface CartItem {
  key: string;
  id: string;
  name: string;
  portion: string;
  price: number;
  qty: number;
  image?: string;
  jainAvailable?: boolean;
  specialInstruction?: string;
}

export interface OrderLineItem {
  id: string;
  name: string;
  portion?: string;
  price: number;
  qty: number;
  specialInstruction?: string;
  kotNo?: string;
}

export interface OrderTotals {
  subtotal: number;
  discount: number;
  taxable: number;
  gstRate: number;
  cgst: number;
  sgst: number;
  rawTotal: number;
  roundOff: number;
  grandTotal: number;
  couponCode: string;
}

export interface KotTicket {
  kotNo: string;
  createdAt: string;
  createdAtIso: string;
  items: OrderLineItem[];
  notes?: string;
}

export interface OrderRecord {
  id: string;
  kotNo: string;
  kots?: KotTicket[];
  billNo: string;
  createdAt: string;
  createdAtIso?: string;
  updatedAtIso?: string;
  orderType: OrderType;
  tableNo: string;
  waiterName: string;
  customerName: string;
  customerPhone?: string;
  deliveryAddress?: string;
  paymentMethod?: PaymentMethod;
  status?: OrderStatus;
  notes: string;
  items: OrderLineItem[];
  totals: OrderTotals;
  source?: "online" | "pos";
}

export interface BackupBundle {
  exportedAt: string;
  settings: RestaurantSettings;
  categories: string[];
  menu: MenuItem[];
  offers: Offer[];
}
