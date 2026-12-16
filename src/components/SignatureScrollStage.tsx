"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { formatINR } from "@/lib/billing";
import type { MenuItem } from "@/types/restaurant";

interface SignatureScrollStageProps {
  menu: MenuItem[];
  zomatoHref?: string;
}

interface ShowcaseSlot {
  dishId: string;
  mediaSrc: string;
  eyebrow: string;
}

const SIGNATURE_SLOTS: ShowcaseSlot[] = [
  {
    dishId: "sr-203",
    mediaSrc: "/images/signature-shahi.webp",
    eyebrow: "Signature 01 · Brass Handi Classic"
  },
  {
    dishId: "sr-201",
    mediaSrc: "/images/dishes/kadhai-paneer.webp",
    eyebrow: "Signature 02 · Wok Tossed"
  },
  {
    dishId: "sr-215",
    mediaSrc: "/images/dishes/dal-makhani.webp",
    eyebrow: "Signature 03 · Overnight Simmered"
  },
  {
    dishId: "sr-101",
    mediaSrc: "/images/dishes/special-kadhai-paneer-rice-combo.webp",
    eyebrow: "Signature 04 · Complete Meal"
  }
];

export function SignatureScrollStage({
  menu,
  zomatoHref = "https://www.zomato.com/ncr/shyam-rasoi-6-palam-new-delhi/order"
}: SignatureScrollStageProps) {
  const [activeIdx, setActiveIdx] = useState(0);
  const [direction, setDirection] = useState(1);

  const items = useMemo(() => {
    return SIGNATURE_SLOTS.map((slot) => {
      const dish = menu.find((m) => m.id === slot.dishId && m.available !== false);
      if (!dish) return null;
      return { dish, mediaSrc: slot.mediaSrc, eyebrow: slot.eyebrow };
    }).filter((x): x is { dish: MenuItem; mediaSrc: string; eyebrow: string } => x !== null);
  }, [menu]);

  if (items.length === 0) return null;

  const safeIdx = activeIdx % items.length;
  const activeEntry = items[safeIdx];
  const activeTitle = activeEntry.dish.name.split(" - ")[0];

  const selectSlide = (nextIdx: number) => {
    const normalized = (nextIdx + items.length) % items.length;
    setDirection(normalized >= safeIdx ? 1 : -1);
    setActiveIdx(normalized);
  };

  return (
    <section
      id="signatures"
      className="sig-showcase-section"
      aria-label="Signature Dishes Showcase"
    >
      <div className="container sig-slide-grid">
        {/* Left: Spring-Animated Signature Dish Platter + Rising Steam */}
        <div className="sig-media-deck">
          <div className="sig-plate-glow" aria-hidden="true" />

          <AnimatePresence mode="wait" custom={direction}>
            <motion.div
              key={activeEntry.dish.id}
              custom={direction}
              className="sig-spring-stage"
              initial={{ opacity: 0, x: direction * 54, scale: 0.86, rotate: direction * -6 }}
              animate={{ opacity: 1, x: 0, scale: 1, rotate: 0 }}
              exit={{ opacity: 0, x: direction * -48, scale: 0.9, rotate: direction * 5 }}
              transition={{ type: "spring", stiffness: 210, damping: 22 }}
            >
              <div className="sig-portrait-platter">
                <img
                  src={activeEntry.mediaSrc}
                  alt={activeTitle}
                  className="sig-plate-img sig-brass-photo"
                  loading="lazy"
                />
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Rising Culinary Steam Wisps */}
          <div className="sig-steam-layer" aria-hidden="true">
            <span className="sig-steam-wisp" />
            <span className="sig-steam-wisp" />
            <span className="sig-steam-wisp" />
            <span className="sig-steam-wisp" />
          </div>
        </div>

        {/* Right: Animated Dish Title, Description & Order CTA */}
        <div className="sig-story-col">
          <div className="sig-top-bar">
            <div className="eyebrow" style={{ marginBottom: 0 }}>
              {activeEntry.eyebrow} • 0{safeIdx + 1} / 0{items.length}
            </div>
            <div className="sig-arrow-group">
              <button
                type="button"
                className="sig-arrow-btn"
                onClick={() => selectSlide(safeIdx - 1)}
                aria-label="Previous signature dish"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                className="sig-arrow-btn"
                onClick={() => selectSlide(safeIdx + 1)}
                aria-label="Next signature dish"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={`${activeEntry.dish.id}-copy`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
            >
              <h2 className="section-title sig-animated-title">{activeTitle}</h2>
              <p className="sig-story-desc">{activeEntry.dish.description}</p>

              <div className="sig-story-meta">
                <span className="veg-mark" aria-hidden="true" />
                <span>{activeEntry.dish.category}</span>
                <strong>{formatINR(activeEntry.dish.price)}</strong>
              </div>

              <div className="sig-cta-row">
                <a
                  href={zomatoHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="edem-btn-primary sig-order-btn"
                >
                  <span>Order Now</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </a>
                <a href="#menu" className="edem-btn-outline">
                  Full Menu
                </a>
              </div>
            </motion.div>
          </AnimatePresence>

          <div className="sig-slot-pills" role="tablist" aria-label="Select signature dish">
            {items.map((entry, idx) => (
              <button
                key={entry.dish.id}
                type="button"
                role="tab"
                aria-selected={idx === safeIdx}
                className={`sig-slot-btn ${idx === safeIdx ? "active" : ""}`}
                onClick={() => selectSlide(idx)}
              >
                0{idx + 1} · {entry.dish.name.split(" - ")[0]}
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
