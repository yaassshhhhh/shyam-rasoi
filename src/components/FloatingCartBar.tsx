"use client";

import { ShoppingBag } from "lucide-react";
import { formatINR } from "@/lib/billing";

interface FloatingCartBarProps {
  itemCount: number;
  subtotal: number;
  onOpenCart: () => void;
}

export function FloatingCartBar({
  itemCount,
  subtotal,
  onOpenCart
}: FloatingCartBarProps) {
  if (itemCount <= 0) return null;

  const itemLabel = itemCount === 1 ? "1 item" : `${itemCount} items`;

  return (
    <div className="floating-cart-bar-wrap no-print" role="region" aria-label="Cart summary">
      <button
        type="button"
        className="floating-cart-bar"
        onClick={onOpenCart}
      >
        <span className="floating-cart-left">
          <ShoppingBag size={17} aria-hidden="true" />
          <span>
            {itemLabel} • {formatINR(subtotal)}
          </span>
        </span>
        <span className="floating-cart-cta">View Cart →</span>
      </button>
    </div>
  );
}
