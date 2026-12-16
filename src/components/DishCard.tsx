"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Minus, Plus } from "lucide-react";
import type { AddToCartPayload } from "@/hooks/useSyamStore";
import { formatINR } from "@/lib/billing";
import type { GroupedMenuDish } from "@/lib/menuGrouping";
import type { CartItem } from "@/types/restaurant";

interface DishCardProps {
  dish: GroupedMenuDish;
  index?: number;
  cart?: CartItem[];
  onAddToCart?: (payload: AddToCartPayload) => void;
  onUpdateCartQty?: (key: string, delta: number) => void;
}

export function DishCard({
  dish,
  index = 0,
  cart = [],
  onAddToCart,
  onUpdateCartQty
}: DishCardProps) {
  const hasMultiplePortions =
    dish.variants.length > 1 || dish.variants[0]?.label !== "Regular";

  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    hasMultiplePortions ? null : dish.variants[0]?.id ?? null
  );
  const [portionPrompt, setPortionPrompt] = useState(false);

  const activeVariant = hasMultiplePortions
    ? dish.variants.find((v) => v.id === selectedVariantId) ?? null
    : dish.variants[0] ?? null;

  const activeCartKey = activeVariant
    ? `${activeVariant.id}::${activeVariant.label}`
    : "";
  const activeCartItem = activeCartKey
    ? cart.find((c) => c.key === activeCartKey)
    : undefined;
  const activeQty = activeCartItem?.qty ?? 0;

  const handleAdd = () => {
    if (!activeVariant) {
      setPortionPrompt(true);
      return;
    }
    setPortionPrompt(false);
    onAddToCart?.({
      id: activeVariant.id,
      name: dish.name,
      portion: activeVariant.label,
      price: activeVariant.price,
      image: dish.image,
      jainAvailable: dish.jainAvailable
    });
  };

  return (
    <motion.article
      className="dish-card"
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        duration: 0.44,
        delay: Math.min((index % 6) * 0.055, 0.28),
        ease: [0.22, 1, 0.36, 1]
      }}
    >
      <div className="dish-media">
        <img
          src={dish.image || "/images/gallery-royal-thali.webp"}
          alt={dish.name}
          loading="lazy"
        />
        {dish.bestseller && <span className="badge-bestseller">★ Bestseller</span>}
        {dish.jainAvailable && <span className="badge-jain">Jain Option</span>}
      </div>
      <div className="dish-body">
        <div className="dish-top">
          <div className="dish-title-row">
            <span className="veg-mark" title="100% Pure Veg" aria-label="Pure Veg" />
            <h3 className="dish-name">{dish.name}</h3>
          </div>
          {!hasMultiplePortions && (
            <span className="dish-price">{formatINR(dish.variants[0]?.price ?? 0)}</span>
          )}
        </div>

        <p className="dish-desc">{dish.description}</p>

        {hasMultiplePortions && (
          <div
            className={`portion-pills ${portionPrompt ? "needs-portion" : ""}`}
            role="radiogroup"
            aria-label={`Select portion for ${dish.name}`}
          >
            {dish.variants.map((v) => {
              const isSelected = selectedVariantId === v.id;
              const inCartQty =
                cart.find((c) => c.key === `${v.id}::${v.label}`)?.qty ?? 0;
              return (
                <button
                  key={v.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  className={`portion-pill portion-pill-btn ${isSelected ? "selected" : ""}`}
                  onClick={() => {
                    setSelectedVariantId(v.id);
                    setPortionPrompt(false);
                  }}
                >
                  <span className="portion-label">{v.label}</span>
                  <strong className="portion-price">{formatINR(v.price)}</strong>
                  {inCartQty > 0 && (
                    <span className="portion-in-cart" title={`${inCartQty} in cart`}>
                      {inCartQty}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {portionPrompt && (
          <div className="dish-portion-hint" role="alert">
            Please select a portion size first
          </div>
        )}

        <div className="dish-card-footer">
          <div className="dish-cat-tag">{dish.category}</div>

          {activeQty > 0 && activeCartKey ? (
            <div className="dish-qty-stepper" aria-label={`Quantity for ${dish.name}`}>
              <button
                type="button"
                onClick={() => onUpdateCartQty?.(activeCartKey, -1)}
                aria-label={`Decrease ${dish.name} quantity`}
              >
                <Minus size={14} />
              </button>
              <span>{activeQty}</span>
              <button
                type="button"
                onClick={() => onUpdateCartQty?.(activeCartKey, 1)}
                aria-label={`Increase ${dish.name} quantity`}
              >
                <Plus size={14} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              className={`dish-add-btn ${hasMultiplePortions && !activeVariant ? "awaiting-portion" : ""}`}
              onClick={handleAdd}
            >
              {hasMultiplePortions && activeVariant
                ? `Add ${activeVariant.label} +`
                : "Add +"}
            </button>
          )}
        </div>
      </div>
    </motion.article>
  );
}
