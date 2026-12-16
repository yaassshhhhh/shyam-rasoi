"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  MotionConfig,
  type PanInfo
} from "framer-motion";
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Leaf,
  List,
  Menu,
  Minus,
  Plus,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Star,
  X
} from "lucide-react";
import type { AddToCartPayload } from "@/hooks/useSyamStore";
import { formatINR } from "@/lib/billing";
import type { GroupedMenuDish } from "@/lib/menuGrouping";
import type { CartItem, RestaurantSettings } from "@/types/restaurant";
import {
  DishPlateOverlay,
  type IngredientLevel,
  type PlateActionNotice
} from "./DishPlateOverlay";

interface MobileMenuExperienceProps {
  settings: RestaurantSettings;
  categories: string[];
  groupedDishes: GroupedMenuDish[];
  cart: CartItem[];
  cartItemCount: number;
  tableNo: string | null;
  onAddToCart: (payload: AddToCartPayload) => void;
  onUpdateCartQty: (key: string, delta: number) => void;
  onOpenCart: () => void;
  onToast: (msg: string) => void;
}

type TopTab = "dishes" | "customize";
type BottomView = "carousel" | "list";

interface IngredientOption {
  id: string;
  label: string;
  removeText: string;
  extraText: string;
  color: string;
  badgeEmoji: string;
}

const INGREDIENTS: IngredientOption[] = [
  { id: "paneer", label: "Paneer", removeText: "Less paneer", extraText: "Extra paneer", color: "#fde68a", badgeEmoji: "🧀" },
  { id: "onion", label: "Onion", removeText: "No onion", extraText: "Extra onion", color: "#e9d5ff", badgeEmoji: "🧅" },
  { id: "garlic", label: "Garlic", removeText: "No garlic", extraText: "Extra garlic", color: "#fef3c7", badgeEmoji: "🧄" },
  { id: "capsicum", label: "Capsicum", removeText: "No capsicum", extraText: "Extra capsicum", color: "#bbf7d0", badgeEmoji: "🫑" },
  { id: "cream", label: "Fresh Cream", removeText: "No cream", extraText: "Extra fresh cream", color: "#f8fafc", badgeEmoji: "🥛" },
  { id: "coriander", label: "Coriander", removeText: "No coriander", extraText: "Extra coriander", color: "#86efac", badgeEmoji: "🌿" },
  { id: "butter", label: "Butter", removeText: "No butter", extraText: "Extra butter", color: "#fcd34d", badgeEmoji: "🧈" },
  { id: "chili", label: "Green Chili", removeText: "No green chili", extraText: "Extra green chili", color: "#a7f3d0", badgeEmoji: "🌶️" }
];

const CATEGORY_GLOW: Record<string, string> = {
  "Rice Combos": "radial-gradient(circle, rgba(232, 155, 60, 0.36) 0%, rgba(33, 133, 75, 0.14) 52%, transparent 74%)",
  "Roti Combos": "radial-gradient(circle, rgba(52, 211, 153, 0.3) 0%, rgba(232, 155, 60, 0.16) 52%, transparent 74%)",
  "Paneer & Soya": "radial-gradient(circle, rgba(244, 184, 96, 0.4) 0%, rgba(217, 119, 6, 0.16) 52%, transparent 74%)",
  "Dal & Sabzi": "radial-gradient(circle, rgba(34, 197, 94, 0.32) 0%, rgba(232, 155, 60, 0.14) 52%, transparent 74%)",
  "Rice & Biryani": "radial-gradient(circle, rgba(251, 191, 36, 0.36) 0%, rgba(34, 197, 94, 0.12) 52%, transparent 74%)",
  "Breads & Rotis": "radial-gradient(circle, rgba(217, 119, 6, 0.36) 0%, rgba(244, 184, 96, 0.14) 52%, transparent 74%)"
};

const SPRING_CONFIG = { type: "spring" as const, stiffness: 260, damping: 26 };

export function MobileMenuExperience({
  settings,
  categories,
  groupedDishes,
  cart,
  cartItemCount,
  tableNo,
  onAddToCart,
  onUpdateCartQty,
  onOpenCart,
  onToast
}: MobileMenuExperienceProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [bottomView, setBottomView] = useState<BottomView>("carousel");
  const [topTab, setTopTab] = useState<TopTab>("dishes");
  const [activeIndex, setActiveIndex] = useState(0);
  const [swipeDir, setSwipeDir] = useState(1);
  const [detailOpen, setDetailOpen] = useState(false);

  const [isDesktop, setIsDesktop] = useState(false);

  // Detail & Customize states
  const [selectedVariantId, setSelectedVariantId] = useState<string>("");
  const [detailQty, setDetailQty] = useState(1);
  const [customByDish, setCustomByDish] = useState<
    Record<string, Record<string, IngredientLevel>>
  >({});
  const [lastPlateAction, setLastPlateAction] = useState<PlateActionNotice | null>(null);
  const actionTimerRef = useRef<number | null>(null);

  // Full Menu List states
  const [listCategory, setListCategory] = useState("All");
  const [listSearch, setListSearch] = useState("");
  const [listPortions, setListPortions] = useState<Record<string, string>>({});

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 769px)");
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    return () => {
      if (actionTimerRef.current) window.clearTimeout(actionTimerRef.current);
    };
  }, []);

  const totalDishes = groupedDishes.length;
  const safeIndex = totalDishes > 0 ? ((activeIndex % totalDishes) + totalDishes) % totalDishes : 0;
  const activeDish = groupedDishes[safeIndex];
  const prevDish =
    totalDishes > 1 ? groupedDishes[(safeIndex - 1 + totalDishes) % totalDishes] : null;
  const nextDish =
    totalDishes > 1 ? groupedDishes[(safeIndex + 1) % totalDishes] : null;

  // Keep selected portion valid whenever dish switches
  const activeVariant = useMemo(() => {
    if (!activeDish) return null;
    return (
      activeDish.variants.find((v) => v.id === selectedVariantId) ||
      activeDish.variants[0] ||
      null
    );
  }, [activeDish, selectedVariantId]);

  const activeVariantCartEntries = useMemo(() => {
    if (!activeVariant) return [];
    return cart.filter(
      (c) => c.id === activeVariant.id && c.portion === activeVariant.label
    );
  }, [cart, activeVariant]);

  const activeDishTotalInCart = useMemo(() => {
    if (!activeDish) return 0;
    const ids = new Set(activeDish.variants.map((v) => v.id));
    return cart
      .filter((c) => ids.has(c.id))
      .reduce((sum, c) => sum + c.qty, 0);
  }, [cart, activeDish]);

  const activeVariantQty = useMemo(
    () => activeVariantCartEntries.reduce((sum, c) => sum + c.qty, 0),
    [activeVariantCartEntries]
  );

  const activeLevels = useMemo(() => {
    if (!activeDish) return {};
    return customByDish[activeDish.key] ?? {};
  }, [customByDish, activeDish]);

  const hasCustomChanges = useMemo(
    () => Object.values(activeLevels).some((lvl) => lvl !== 1),
    [activeLevels]
  );

  const glowGradient =
    (activeDish && CATEGORY_GLOW[activeDish.category]) ||
    CATEGORY_GLOW["Paneer & Soya"];

  const stepDish = (delta: number) => {
    if (totalDishes <= 1) return;
    setSwipeDir(delta >= 0 ? 1 : -1);
    setActiveIndex((prev) => (prev + delta + totalDishes) % totalDishes);
    setSelectedVariantId("");
    setDetailQty(1);
    setLastPlateAction(null);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (bottomView !== "carousel" || detailOpen) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        stepDish(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        stepDish(-1);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  const handleDragEnd = (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (detailOpen) return;
    if (info.offset.x < -45 || info.velocity.x < -300) {
      stepDish(1);
    } else if (info.offset.x > 45 || info.velocity.x > 300) {
      stepDish(-1);
    }
  };

  const openDishDetailByIndex = (idx: number) => {
    setActiveIndex(idx);
    setSelectedVariantId("");
    setDetailQty(1);
    setBottomView("carousel");
    setTopTab("dishes");
    setDetailOpen(true);
  };

  const handleQuickAdd = (dish: GroupedMenuDish, chosenVariantId?: string) => {
    const chosen =
      dish.variants.find((v) => v.id === chosenVariantId) || dish.variants[0];
    if (!chosen) return;
    onAddToCart({
      id: chosen.id,
      name: dish.name,
      portion: chosen.label,
      price: chosen.price,
      image: dish.image,
      jainAvailable: dish.jainAvailable,
      qty: 1
    });
    onToast(`Added ${dish.name} (${chosen.label}) to cart`);
  };

  const handleDetailAdd = () => {
    if (!activeDish || !activeVariant) return;
    onAddToCart({
      id: activeVariant.id,
      name: activeDish.name,
      portion: activeVariant.label,
      price: activeVariant.price,
      image: activeDish.image,
      jainAvailable: activeDish.jainAvailable,
      qty: detailQty
    });
    onToast(`Added ${detailQty} × ${activeDish.name} to cart`);
    setDetailQty(1);
    setDetailOpen(false);
  };

  const adjustIngredient = (id: string, delta: -1 | 1) => {
    if (!activeDish) return;
    const ing = INGREDIENTS.find((item) => item.id === id);
    if (!ing) return;

    const currentLevel: IngredientLevel = activeLevels[id] ?? 1;
    const nextLevel = Math.max(0, Math.min(2, currentLevel + delta)) as IngredientLevel;
    if (nextLevel === currentLevel) return;

    setCustomByDish((prev) => ({
      ...prev,
      [activeDish.key]: {
        ...(prev[activeDish.key] ?? {}),
        [id]: nextLevel
      }
    }));

    const notice: PlateActionNotice =
      nextLevel === 2
        ? { id, label: `+ ${ing.extraText}`, kind: "add", seq: Date.now() }
        : nextLevel === 0
          ? { id, label: `− ${ing.removeText}`, kind: "remove", seq: Date.now() }
          : {
              id,
              label: currentLevel === 0 ? `+ ${ing.label} added back` : `Regular ${ing.label}`,
              kind: "restore",
              seq: Date.now()
            };

    setLastPlateAction(notice);
    if (actionTimerRef.current) window.clearTimeout(actionTimerRef.current);
    actionTimerRef.current = window.setTimeout(() => {
      setLastPlateAction(null);
    }, 1800);
  };

  const resetActiveCustomization = () => {
    if (!activeDish) return;
    setCustomByDish((prev) => {
      const next = { ...prev };
      delete next[activeDish.key];
      return next;
    });
    setLastPlateAction({
      id: "reset",
      label: "Reset to chef recipe",
      kind: "restore",
      seq: Date.now()
    });
    if (actionTimerRef.current) window.clearTimeout(actionTimerRef.current);
    actionTimerRef.current = window.setTimeout(() => {
      setLastPlateAction(null);
    }, 1600);
  };

  const customChanges = useMemo(() => {
    const added: string[] = [];
    const removed: string[] = [];
    for (const ing of INGREDIENTS) {
      const lvl = activeLevels[ing.id] ?? 1;
      if (lvl === 2) added.push(ing.extraText);
      if (lvl === 0) removed.push(ing.removeText);
    }
    return { added, removed };
  }, [activeLevels]);

  const customInstruction = useMemo(() => {
    return [...customChanges.added, ...customChanges.removed].join(", ");
  }, [customChanges]);

  const handleConfirmCustom = () => {
    if (!activeDish || !activeVariant) return;
    onAddToCart({
      id: activeVariant.id,
      name: activeDish.name,
      portion: activeVariant.label,
      price: activeVariant.price,
      image: activeDish.image,
      jainAvailable: activeDish.jainAvailable,
      qty: 1,
      specialInstruction: customInstruction
    });
    onToast(
      customInstruction
        ? `Added ${activeDish.name} (${customInstruction})`
        : `Added ${activeDish.name} to cart`
    );
    setCustomByDish((prev) => {
      const next = { ...prev };
      delete next[activeDish.key];
      return next;
    });
    setLastPlateAction(null);
    setTopTab("dishes");
  };

  const adjustVariantCart = (entries: CartItem[], dish: GroupedMenuDish, variantId: string, delta: number) => {
    if (entries.length === 0) {
      if (delta > 0) handleQuickAdd(dish, variantId);
      return;
    }
    const targetEntry = entries[entries.length - 1];
    onUpdateCartQty(targetEntry.key, delta);
  };

  const filteredListDishes = useMemo(() => {
    const q = listSearch.trim().toLowerCase();
    return groupedDishes.filter((d) => {
      if (listCategory === "Bestsellers" && !d.bestseller) return false;
      if (listCategory !== "All" && listCategory !== "Bestsellers" && d.category !== listCategory) {
        return false;
      }
      if (q) {
        const hay = `${d.name} ${d.category} ${d.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [groupedDishes, listCategory, listSearch]);

  if (!activeDish) return null;

  return (
    <MotionConfig reducedMotion="user">
      <div className="mob-app-shell">
        {/* Top App Bar */}
        <header className="mob-topbar">
          <button
            type="button"
            className="mob-icon-btn"
            onClick={() => setDrawerOpen((v) => !v)}
            aria-label={drawerOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={drawerOpen}
          >
            {drawerOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <Link href="/" className="mob-brand-center" aria-label="Shyam Rasoi Home">
            <img
              src={settings.logoUrl || "/images/logo.jpg"}
              alt={settings.name}
              className="mob-brand-logo"
            />
            <span className="mob-brand-name">{settings.name}</span>
          </Link>

          <button
            type="button"
            className="mob-icon-btn mob-cart-icon-btn"
            onClick={onOpenCart}
            aria-label={`Open cart (${cartItemCount} items)`}
          >
            <ShoppingBag size={20} />
            {cartItemCount > 0 && (
              <span className="mob-cart-badge">{cartItemCount}</span>
            )}
          </button>
        </header>

        {/* Slide-down Hamburger Drawer */}
        <AnimatePresence>
          {drawerOpen && (
            <motion.nav
              className="mob-nav-drawer"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={SPRING_CONFIG}
              aria-label="Mobile menu navigation"
            >
              <Link href="/" onClick={() => setDrawerOpen(false)}>Home</Link>
              <Link href="/about" onClick={() => setDrawerOpen(false)}>About Us</Link>
              <Link href="/visit" onClick={() => setDrawerOpen(false)}>Visit Us &amp; Map</Link>
              <button
                type="button"
                onClick={() => {
                  setBottomView("list");
                  setDetailOpen(false);
                  setDrawerOpen(false);
                }}
              >
                Full Menu ({groupedDishes.length})
              </button>
              <a href={`tel:${settings.phone.replace(/\s+/g, "")}`}>
                Call {settings.phone}
              </a>
            </motion.nav>
          )}
        </AnimatePresence>

        {/* Table Pill if opened via Table QR */}
        {tableNo && (
          <div className="mob-table-strip">
            <span className="veg-mark" aria-hidden="true" />
            <span>Table {tableNo} • Digital Dine-In</span>
          </div>
        )}

        {/* VIEW A: CAROUSEL + DISH DETAIL + CUSTOMIZE */}
        {bottomView === "carousel" && (
          <main className="mob-stage-main">
            {/* Segmented Toggle: Dishes | Customize (hidden during detail view for clean shared hero) */}
            {!detailOpen && (
              <div className="mob-tabs-wrap" role="tablist" aria-label="Menu view tabs">
                <button
                  type="button"
                  role="tab"
                  aria-selected={topTab === "dishes"}
                  className={`mob-tab-btn ${topTab === "dishes" ? "active" : ""}`}
                  onClick={() => setTopTab("dishes")}
                >
                  {topTab === "dishes" && (
                    <motion.span
                      layoutId="mobTabPill"
                      className="mob-tab-pill-bg"
                      transition={SPRING_CONFIG}
                    />
                  )}
                  <span className="mob-tab-text">Dishes</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={topTab === "customize"}
                  className={`mob-tab-btn ${topTab === "customize" ? "active" : ""}`}
                  onClick={() => setTopTab("customize")}
                >
                  {topTab === "customize" && (
                    <motion.span
                      layoutId="mobTabPill"
                      className="mob-tab-pill-bg"
                      transition={SPRING_CONFIG}
                    />
                  )}
                  <span className="mob-tab-text">Customize</span>
                </button>
              </div>
            )}

            {/* Back Arrow Bar when Detail View is Open */}
            {detailOpen && (
              <motion.div
                className="mob-detail-topbar"
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={SPRING_CONFIG}
              >
                <button
                  type="button"
                  className="mob-back-btn"
                  onClick={() => setDetailOpen(false)}
                  aria-label="Back to dish carousel"
                >
                  <ArrowLeft size={18} />
                  <span>Back</span>
                </button>
                <span className="mob-detail-cat-chip">{activeDish.category}</span>
              </motion.div>
            )}

            {/* Dynamic Category Radial Glow Behind Plate */}
            <div className={`mob-plate-arena ${detailOpen ? "is-detail-mode" : ""}`}>
              <motion.div
                className="mob-category-glow"
                animate={{
                  background: glowGradient,
                  x: detailOpen ? (isDesktop ? "28%" : "38%") : "0%",
                  scale: detailOpen ? 1.15 : 1
                }}
                transition={{ duration: 0.45 }}
                aria-hidden="true"
              />

              {/* Peeking Left & Right Circular Plates (carousel idle state only) */}
              {!detailOpen && topTab === "dishes" && prevDish && (
                <motion.button
                  type="button"
                  className="mob-peek-plate mob-peek-left"
                  onClick={() => stepDish(-1)}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 0.42, scale: 0.66 }}
                  transition={SPRING_CONFIG}
                  aria-label={`Previous dish: ${prevDish.name}`}
                >
                  <img src={prevDish.image} alt="" loading="lazy" />
                </motion.button>
              )}

              {!detailOpen && topTab === "dishes" && nextDish && (
                <motion.button
                  type="button"
                  className="mob-peek-plate mob-peek-right"
                  onClick={() => stepDish(1)}
                  initial={{ opacity: 0, scale: 0.6 }}
                  animate={{ opacity: 0.42, scale: 0.66 }}
                  transition={SPRING_CONFIG}
                  aria-label={`Next dish: ${nextDish.name}`}
                >
                  <img src={nextDish.image} alt="" loading="lazy" />
                </motion.button>
              )}

              {/* Active Center Plate (draggable in carousel, slides right in detail) */}
              <div className={`mob-active-plate-slot ${detailOpen ? "is-detail" : ""}`}>
                <AnimatePresence mode="popLayout" custom={swipeDir}>
                  <motion.div
                    key={activeDish.key}
                    custom={swipeDir}
                    className={`mob-plate-motion-wrap ${detailOpen ? "is-detail" : ""}`}
                    initial={
                      detailOpen
                        ? {
                            x: isDesktop ? 0 : "44%",
                            y: isDesktop ? 0 : 10,
                            scale: isDesktop ? 1.08 : 1.12,
                            opacity: 1
                          }
                        : { x: swipeDir * 110, rotate: swipeDir * 12, scale: 0.82, opacity: 0 }
                    }
                    animate={{
                      x: detailOpen ? (isDesktop ? 0 : "44%") : 0,
                      y: detailOpen ? (isDesktop ? 0 : 10) : 0,
                      rotate: 0,
                      scale: detailOpen ? (isDesktop ? 1.08 : 1.12) : 1,
                      opacity: 1
                    }}
                    exit={{
                      x: swipeDir * -110,
                      rotate: swipeDir * -12,
                      scale: 0.82,
                      opacity: 0
                    }}
                    transition={SPRING_CONFIG}
                    drag={!detailOpen && topTab === "dishes" ? "x" : false}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.42}
                    whileDrag={{ scale: 0.96, rotate: 4 }}
                    onDragEnd={handleDragEnd}
                    onClick={() => {
                      if (!detailOpen && topTab === "dishes") setDetailOpen(true);
                    }}
                    role={!detailOpen && topTab === "dishes" ? "button" : undefined}
                    tabIndex={!detailOpen && topTab === "dishes" ? 0 : undefined}
                    aria-label={
                      !detailOpen && topTab === "dishes"
                        ? `View details for ${activeDish.name}`
                        : undefined
                    }
                    onKeyDown={(e) => {
                      if (!detailOpen && topTab === "dishes" && (e.key === "Enter" || e.key === " ")) {
                        setDetailOpen(true);
                      }
                    }}
                  >
                    <div className="mob-circular-plate">
                      <img src={activeDish.image} alt={activeDish.name} />
                      <DishPlateOverlay
                        levels={activeLevels}
                        visible={!detailOpen && (topTab === "customize" || hasCustomChanges)}
                        lastAction={lastPlateAction}
                      />
                      <AnimatePresence>
                        {activeDishTotalInCart > 0 && (
                          <motion.div
                            key={activeDishTotalInCart}
                            className="mob-plate-cart-badge"
                            initial={{ scale: 0.7, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.7, opacity: 0 }}
                            transition={{ type: "spring", stiffness: 360, damping: 20 }}
                          >
                            {activeDishTotalInCart} in cart
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  </motion.div>
                </AnimatePresence>

                {/* Subtle prev/next arrows in Customize or Carousel */}
                {!detailOpen && totalDishes > 1 && (
                  <div className="mob-plate-arrows">
                    <button
                      type="button"
                      className="mob-plate-arrow-btn"
                      onClick={() => stepDish(-1)}
                      aria-label="Previous dish"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <span className="mob-dish-counter">
                      {safeIndex + 1} / {totalDishes}
                    </span>
                    <button
                      type="button"
                      className="mob-plate-arrow-btn"
                      onClick={() => stepDish(1)}
                      aria-label="Next dish"
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                )}
              </div>

              {/* Detail View Left Overlay Content */}
              <AnimatePresence>
                {detailOpen && (
                  <motion.div
                    key={`${activeDish.key}-detail`}
                    className="mob-detail-left"
                    initial={{ opacity: 0, x: -24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -18 }}
                    transition={SPRING_CONFIG}
                  >
                    <div className="mob-detail-tags">
                      <span className="mob-detail-tag mob-tag-veg">
                        <Leaf size={12} aria-hidden="true" />
                        <span>100% Pure Veg</span>
                      </span>
                      {activeDish.jainAvailable && (
                        <span className="mob-detail-tag mob-tag-jain">
                          <span>Jain Option Available</span>
                        </span>
                      )}
                      {activeDish.bestseller && (
                        <span className="mob-detail-tag mob-tag-best">
                          <Sparkles size={12} aria-hidden="true" />
                          <span>Bestseller</span>
                        </span>
                      )}
                    </div>

                    <h1 className="mob-detail-title">{activeDish.name}</h1>
                    <p className="mob-detail-desc">{activeDish.description}</p>

                    <div className="mob-detail-price-row">
                      <strong className="mob-detail-price">
                        {formatINR(activeVariant?.price ?? 0)}
                      </strong>
                      {typeof activeDish.rating === "number" && (
                        <span className="mob-rating-pill">
                          <Star size={13} fill="#f4b860" stroke="#f4b860" />
                          <span>{activeDish.rating.toFixed(1)}</span>
                          {typeof activeDish.reviewsCount === "number" && (
                            <span className="mob-review-count">({activeDish.reviewsCount})</span>
                          )}
                        </span>
                      )}
                    </div>

                    {/* Portion Chips where applicable */}
                    {(activeDish.variants.length > 1 ||
                      activeDish.variants[0]?.label !== "Regular") && (
                      <div className="mob-portion-row" role="radiogroup" aria-label="Choose portion">
                        {activeDish.variants.map((v) => {
                          const isSelected = activeVariant?.id === v.id;
                          return (
                            <button
                              key={v.id}
                              type="button"
                              role="radio"
                              aria-checked={isSelected}
                              className={`mob-portion-chip ${isSelected ? "selected" : ""}`}
                              onClick={() => setSelectedVariantId(v.id)}
                            >
                              <span>{v.label}</span>
                              <strong>{formatINR(v.price)}</strong>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* Quantity Stepper + Gold Add to Cart */}
                    <div className="mob-detail-cta-row">
                      <div className="mob-qty-stepper" aria-label="Quantity selector">
                        <button
                          type="button"
                          onClick={() => setDetailQty((q) => Math.max(1, q - 1))}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={15} />
                        </button>
                        <span>{detailQty}</span>
                        <button
                          type="button"
                          onClick={() => setDetailQty((q) => q + 1)}
                          aria-label="Increase quantity"
                        >
                          <Plus size={15} />
                        </button>
                      </div>

                      <button
                        type="button"
                        className="mob-gold-add-btn"
                        onClick={handleDetailAdd}
                      >
                        Add to Cart • {formatINR((activeVariant?.price ?? 0) * detailQty)}
                      </button>
                    </div>
                    {activeVariantQty > 0 && activeVariant && (
                      <div className="mob-detail-incart-row">
                        <span>
                          Currently in cart ({activeVariant.label}):{" "}
                          <strong>{activeVariantQty}</strong>
                        </span>
                        <div className="dish-qty-stepper">
                          <button
                            type="button"
                            onClick={() =>
                              adjustVariantCart(activeVariantCartEntries, activeDish, activeVariant.id, -1)
                            }
                            aria-label="Decrease cart quantity"
                          >
                            <Minus size={13} />
                          </button>
                          <span>{activeVariantQty}</span>
                          <button
                            type="button"
                            onClick={() =>
                              adjustVariantCart(activeVariantCartEntries, activeDish, activeVariant.id, 1)
                            }
                            aria-label="Increase cart quantity"
                          >
                            <Plus size={13} />
                          </button>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Dish Name + Horizontal Quick Card (when Dishes tab is active & detail closed) */}
            {!detailOpen && topTab === "dishes" && (
              <motion.div
                className="mob-carousel-footer"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={SPRING_CONFIG}
              >
                <div className="mob-plate-caption">
                  <h2 className="mob-plate-title">{activeDish.name}</h2>
                  <p className="mob-plate-sub">
                    {activeDish.bestseller
                      ? `Bestseller • ${activeDish.category}`
                      : `100% Pure Veg • ${activeDish.category}`}
                  </p>
                </div>

                {/* Horizontal Dish Summary Card */}
                <div className="mob-horiz-card">
                  <img
                    src={activeDish.image}
                    alt={activeDish.name}
                    className="mob-horiz-thumb"
                    onClick={() => setDetailOpen(true)}
                  />
                  <div className="mob-horiz-meta" onClick={() => setDetailOpen(true)}>
                    <strong className="mob-horiz-name">{activeDish.name}</strong>
                    <div className="mob-horiz-subrow">
                      <span className="mob-horiz-price">
                        {formatINR(activeVariant?.price ?? 0)}
                      </span>
                      {typeof activeDish.rating === "number" && (
                        <span className="mob-rating-inline">
                          <Star size={12} fill="#f4b860" stroke="#f4b860" />
                          <span>{activeDish.rating.toFixed(1)}</span>
                        </span>
                      )}
                      {activeDish.variants.length > 1 && (
                        <span className="mob-horiz-portion">
                          • {activeVariant?.label}
                        </span>
                      )}
                    </div>
                  </div>

                  {activeVariantQty > 0 && activeVariant ? (
                    <div className="dish-qty-stepper">
                      <button
                        type="button"
                        onClick={() =>
                          adjustVariantCart(activeVariantCartEntries, activeDish, activeVariant.id, -1)
                        }
                        aria-label="Decrease quantity"
                      >
                        <Minus size={13} />
                      </button>
                      <span>{activeVariantQty}</span>
                      <button
                        type="button"
                        onClick={() =>
                          adjustVariantCart(activeVariantCartEntries, activeDish, activeVariant.id, 1)
                        }
                        aria-label="Increase quantity"
                      >
                        <Plus size={13} />
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="mob-card-add-btn"
                      onClick={() => handleQuickAdd(activeDish, activeVariant?.id)}
                    >
                      Add +
                    </button>
                  )}
                </div>
              </motion.div>
            )}

            {/* Customize Tab Body */}
            {!detailOpen && topTab === "customize" && (
              <motion.div
                className="mob-customize-panel"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={SPRING_CONFIG}
              >
                <div className="mob-plate-caption">
                  <h2 className="mob-plate-title">{activeDish.name}</h2>
                  <p className="mob-plate-sub">
                    Tap + to add extra or − to remove directly on your dish
                  </p>
                </div>

                {/* Portion Switcher if dish has Quarter / Half / Full */}
                {activeDish.variants.length > 1 && (
                  <div className="mob-portion-row" style={{ justifyContent: "center" }}>
                    {activeDish.variants.map((v) => {
                      const isSelected = activeVariant?.id === v.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          className={`mob-portion-chip ${isSelected ? "selected" : ""}`}
                          onClick={() => setSelectedVariantId(v.id)}
                        >
                          <span>{v.label}</span>
                          <strong>{formatINR(v.price)}</strong>
                        </button>
                      );
                    })}
                  </div>
                )}

                {/* Ingredient Chips Row with Live − / + Controls */}
                <div className="mob-ingredients-row" role="list" aria-label="Customize ingredients">
                  {INGREDIENTS.map((ing) => {
                    const level: IngredientLevel = activeLevels[ing.id] ?? 1;
                    const isRemoved = level === 0;
                    const isExtra = level === 2;
                    return (
                      <div
                        key={ing.id}
                        role="listitem"
                        className={`mob-ingredient-chip ${
                          isRemoved ? "is-removed" : isExtra ? "is-extra" : ""
                        }`}
                      >
                        <button
                          type="button"
                          className="mob-ingredient-main-btn"
                          onClick={() =>
                            adjustIngredient(ing.id, isExtra ? -1 : 1)
                          }
                          aria-label={`${ing.label}: ${
                            isRemoved ? "Removed" : isExtra ? "Extra" : "Regular"
                          }`}
                        >
                          <span
                            className="mob-ingredient-avatar"
                            style={{ background: `${ing.color}22` }}
                          >
                            <span aria-hidden="true">{ing.badgeEmoji}</span>
                          </span>
                          <span className="mob-ingredient-name">{ing.label}</span>
                          <span className="mob-ingredient-state">
                            {isRemoved ? "Removed" : isExtra ? "Extra +" : "Regular"}
                          </span>
                        </button>

                        <div className="mob-ing-controls">
                          <button
                            type="button"
                            className={`mob-ing-ctrl-btn is-minus ${isRemoved ? "disabled" : ""}`}
                            onClick={() => adjustIngredient(ing.id, -1)}
                            disabled={isRemoved}
                            aria-label={`Remove or reduce ${ing.label}`}
                          >
                            <Minus size={11} />
                          </button>
                          <button
                            type="button"
                            className={`mob-ing-ctrl-btn is-plus ${isExtra ? "disabled" : ""}`}
                            onClick={() => adjustIngredient(ing.id, 1)}
                            disabled={isExtra}
                            aria-label={`Add extra ${ing.label}`}
                          >
                            <Plus size={11} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {(customChanges.added.length > 0 || customChanges.removed.length > 0) && (
                  <div className="mob-custom-note-preview">
                    <div className="mob-custom-note-text">
                      {customChanges.added.length > 0 && (
                        <span>
                          Added: <strong>{customChanges.added.join(", ")}</strong>
                        </span>
                      )}
                      {customChanges.added.length > 0 && customChanges.removed.length > 0 && (
                        <span> • </span>
                      )}
                      {customChanges.removed.length > 0 && (
                        <span>
                          Removed: <strong>{customChanges.removed.join(", ")}</strong>
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      className="mob-custom-reset-btn"
                      onClick={resetActiveCustomization}
                    >
                      <RotateCcw size={12} aria-hidden="true" />
                      <span>Reset</span>
                    </button>
                  </div>
                )}

                <div className="mob-confirm-wrap">
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.96 }}
                    className="mob-gold-confirm-btn"
                    onClick={handleConfirmCustom}
                  >
                    <Check size={18} strokeWidth={2.5} aria-hidden="true" />
                    <span>
                      Confirm &amp; Add ({formatINR(activeVariant?.price ?? 0)})
                    </span>
                  </motion.button>
                </div>
              </motion.div>
            )}
          </main>
        )}

        {/* VIEW B: FULL MENU LIST (from List bottom nav button) */}
        {bottomView === "list" && (
          <main className="mob-list-main">
            <div className="mob-list-sticky">
              <div className="mob-list-search-wrap">
                <input
                  type="search"
                  className="mob-list-search"
                  value={listSearch}
                  onChange={(e) => setListSearch(e.target.value)}
                  placeholder="Search paneer, dal, naan..."
                  aria-label="Search full menu list"
                />
              </div>
              <div className="mob-list-cats" role="tablist" aria-label="Menu categories">
                {["All", "Bestsellers", ...categories].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={listCategory === cat}
                    className={`cat-pill ${listCategory === cat ? "active" : ""}`}
                    onClick={() => setListCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="mob-list-cards">
              {filteredListDishes.length === 0 ? (
                <div className="mob-list-empty">
                  No matching dishes found.{" "}
                  <button
                    type="button"
                    className="edem-link-accent"
                    onClick={() => {
                      setListCategory("All");
                      setListSearch("");
                    }}
                  >
                    Reset
                  </button>
                </div>
              ) : (
                filteredListDishes.map((dish, idx) => {
                  const chosenVariant =
                    dish.variants.find((v) => v.id === listPortions[dish.key]) ||
                    dish.variants[0];
                  const fullIndex = groupedDishes.findIndex((g) => g.key === dish.key);
                  const matchingCartEntries = chosenVariant
                    ? cart.filter(
                        (c) => c.id === chosenVariant.id && c.portion === chosenVariant.label
                      )
                    : [];
                  const totalQty = matchingCartEntries.reduce((sum, c) => sum + c.qty, 0);

                  return (
                    <motion.article
                      key={dish.key}
                      className="mob-list-card"
                      initial={{ opacity: 0, y: 16 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, amount: 0.1 }}
                      transition={{
                        duration: 0.36,
                        delay: Math.min((idx % 5) * 0.04, 0.2),
                        ease: [0.22, 1, 0.36, 1]
                      }}
                    >
                      <img
                        src={dish.image}
                        alt={dish.name}
                        loading="lazy"
                        className="mob-list-thumb"
                        onClick={() => fullIndex >= 0 && openDishDetailByIndex(fullIndex)}
                      />

                      <div className="mob-list-info">
                        <div className="mob-list-title-row">
                          <span className="veg-mark" aria-hidden="true" />
                          <h3
                            onClick={() => fullIndex >= 0 && openDishDetailByIndex(fullIndex)}
                          >
                            {dish.name}
                          </h3>
                        </div>

                        <div className="mob-list-sub">
                          <span>{dish.category}</span>
                          {typeof dish.rating === "number" && (
                            <span className="mob-rating-inline">
                              <Star size={11} fill="#f4b860" stroke="#f4b860" />
                              <span>{dish.rating.toFixed(1)}</span>
                            </span>
                          )}
                        </div>

                        {dish.variants.length > 1 && (
                          <div className="mob-list-portions">
                            {dish.variants.map((v) => (
                              <button
                                key={v.id}
                                type="button"
                                className={`mob-mini-portion ${
                                  chosenVariant?.id === v.id ? "active" : ""
                                }`}
                                onClick={() =>
                                  setListPortions((prev) => ({
                                    ...prev,
                                    [dish.key]: v.id
                                  }))
                                }
                              >
                                {v.label} {formatINR(v.price)}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="mob-list-right">
                        <strong className="mob-list-price">
                          {formatINR(chosenVariant?.price ?? 0)}
                        </strong>

                        {totalQty > 0 && chosenVariant ? (
                          <div className="dish-qty-stepper">
                            <button
                              type="button"
                              onClick={() =>
                                adjustVariantCart(matchingCartEntries, dish, chosenVariant.id, -1)
                              }
                              aria-label="Decrease quantity"
                            >
                              <Minus size={12} />
                            </button>
                            <span>{totalQty}</span>
                            <button
                              type="button"
                              onClick={() =>
                                adjustVariantCart(matchingCartEntries, dish, chosenVariant.id, 1)
                              }
                              aria-label="Increase quantity"
                            >
                              <Plus size={12} />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            className="mob-card-add-btn"
                            onClick={() => handleQuickAdd(dish, chosenVariant?.id)}
                          >
                            Add +
                          </button>
                        )}
                      </div>
                    </motion.article>
                  );
                })
              )}
            </div>
          </main>
        )}

        {/* Fixed Bottom Navigation Bar: Menu Icon | Big Gold + (Cart) | List Icon */}
        <nav className="mob-bottom-nav" aria-label="Mobile menu view switcher">
          <button
            type="button"
            className={`mob-bottom-nav-item ${bottomView === "carousel" ? "active" : ""}`}
            onClick={() => {
              setBottomView("carousel");
              setDetailOpen(false);
            }}
            aria-label="Dish Carousel"
          >
            <LayoutGrid size={20} />
            <span>Menu</span>
          </button>

          <button
            type="button"
            className="mob-bottom-plus-fab"
            onClick={onOpenCart}
            aria-label={`Open cart (${cartItemCount} items)`}
          >
            <Plus size={26} strokeWidth={2.5} />
            {cartItemCount > 0 && (
              <span className="mob-bottom-plus-badge">{cartItemCount}</span>
            )}
          </button>

          <button
            type="button"
            className={`mob-bottom-nav-item ${bottomView === "list" ? "active" : ""}`}
            onClick={() => {
              setBottomView("list");
              setDetailOpen(false);
            }}
            aria-label="Full Menu List"
          >
            <List size={20} />
            <span>List</span>
          </button>
        </nav>
      </div>
    </MotionConfig>
  );
}
