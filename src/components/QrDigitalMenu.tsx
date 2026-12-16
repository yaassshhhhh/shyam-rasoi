"use client";

import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { useSyamStore } from "@/hooks/useSyamStore";
import { groupMenuDishes } from "@/lib/menuGrouping";
import type { OrderRecord } from "@/types/restaurant";
import { CartDrawer } from "./CartDrawer";
import { MobileMenuExperience } from "./MobileMenuExperience";
import { PrintTicketModal, type PrintMode } from "./pos/PrintTicketModal";

export function QrDigitalMenu() {
  const {
    settings,
    categories,
    menu,
    offers,
    cart,
    addToCart,
    updateCartQty,
    updateCartInstruction,
    removeFromCart,
    clearCart,
    addOrder
  } = useSyamStore();
  const searchParams = useSearchParams();
  const tableNo = searchParams.get("table");

  const [toast, setToast] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [ticketPreview, setTicketPreview] = useState<{
    order: OrderRecord;
    mode: PrintMode;
  } | null>(null);

  const cartItemCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty, 0),
    [cart]
  );

  const groupedDishes = useMemo(() => groupMenuDishes(menu), [menu]);

  const showToastMsg = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 2000);
  };

  return (
    <div className={`qr-menu-shell customer-theme ${cartItemCount > 0 ? "has-mobile-bar" : ""}`}>
      <MobileMenuExperience
        settings={settings}
        categories={categories}
        groupedDishes={groupedDishes}
        cart={cart}
        cartItemCount={cartItemCount}
        tableNo={tableNo}
        onAddToCart={addToCart}
        onUpdateCartQty={updateCartQty}
        onOpenCart={() => setCartOpen(true)}
        onToast={showToastMsg}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        offers={offers}
        settings={settings}
        defaultTableNo={tableNo}
        onUpdateQty={updateCartQty}
        onUpdateInstruction={updateCartInstruction}
        onRemoveItem={removeFromCart}
        onClearCart={clearCart}
        onPlaceOrder={(order) => {
          addOrder(order);
          setToast(`Order ${order.billNo} placed!`);
          window.setTimeout(() => setToast(""), 2400);
        }}
        onOpenTicket={(order, mode) => {
          setCartOpen(false);
          setTicketPreview({ order, mode });
        }}
      />

      {ticketPreview && (
        <PrintTicketModal
          mode={ticketPreview.mode}
          order={ticketPreview.order}
          settings={settings}
          onClose={() => setTicketPreview(null)}
        />
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
