"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  CalendarCheck2,
  Menu,
  MessageCircle,
  Phone,
  ShoppingBag,
  X
} from "lucide-react";
import { DEFAULT_GALLERY } from "@/data/defaults";
import { useSyamStore } from "@/hooks/useSyamStore";
import { formatINR, safeExternalUrl } from "@/lib/billing";
import { groupMenuDishes } from "@/lib/menuGrouping";
import type { GalleryItem, OrderRecord } from "@/types/restaurant";
import { CartDrawer } from "./CartDrawer";
import { DishCard } from "./DishCard";
import { FloatingCartBar } from "./FloatingCartBar";
import { PrintTicketModal, type PrintMode } from "./pos/PrintTicketModal";
import { ReviewsSection } from "./ReviewsSection";
import { ScrollHeroVideo } from "./ScrollHeroVideo";
import { SplashIntro } from "./SplashIntro";

const MARQUEE_PHRASES = [
  "100% PURE VEG",
  "FRESH TANDOOR",
  "JAIN OPTIONS",
  "FAMILY DINING"
];

const KITCHEN_FEATURED_IDS = [
  "sr-117", // Matar Mushroom with 2 Tandoori Roti
  "sr-116", // Mix Veg with 2 Tandoori Roti
  "sr-113", // Tawa Paneer with 2 Tandoori Roti
  "sr-115", // Soya Chaap with 2 Tandoori Roti
  "sr-112", // Paneer Bhujia with 2 Tandoori Roti
  "sr-114"  // Tawa Chaap with 2 Tandoori Roti
];

export function CustomerWebsite() {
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
  const tableParam = searchParams.get("table");

  const [scrolled, setScrolled] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [ticketPreview, setTicketPreview] = useState<{
    order: OrderRecord;
    mode: PrintMode;
  } | null>(null);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [showAllHome, setShowAllHome] = useState(false);
  const [toast, setToast] = useState("");
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const cartItemCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.qty, 0),
    [cart]
  );
  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.qty, 0),
    [cart]
  );

  const zomatoHref = safeExternalUrl(
    settings.zomatoUrl,
    "https://www.zomato.com/ncr/shyam-rasoi-6-palam-new-delhi/order"
  );
  const swiggyHref = safeExternalUrl(
    settings.swiggyUrl,
    "https://www.swiggy.com/city/delhi/shyam-rasoi-mohan-nagar-sagarpur-rest1063903"
  );
  const instagramHref = safeExternalUrl(
    settings.instagramUrl,
    "https://www.instagram.com/shyamrasoisagarpur27?utm_source=qr&bqrl=MWwxZHJtc2h1dDR3bw%3D%3D"
  );
  const whatsappHref = "https://wa.me/918130555206";

  const logoSrc = (settings.logoUrl || "/images/logo.jpg").trim() || "/images/logo.jpg";
  const phoneHref = `tel:${settings.phone.replace(/\s+/g, "")}`;
  const instagramHandle = useMemo(() => {
    try {
      const path = new URL(instagramHref).pathname.replace(/^\/+|\/+$/g, "");
      return path ? `@${path.split("/")[0]}` : "@shyamrasoisagarpur27";
    } catch {
      return "@shyamrasoisagarpur27";
    }
  }, [instagramHref]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(""), 2200);
  };

  const groupedDishes = useMemo(() => groupMenuDishes(menu), [menu]);

  // Show classic non-combo bestsellers first (Main Course / Biryani / Breads) instead of 6 rice combos
  const bestsellers = useMemo(() => {
    const nonComboBestsellers = groupedDishes.filter(
      (d) => d.bestseller && d.category !== "Combos & Meals"
    );
    const comboBestsellers = groupedDishes.filter(
      (d) => d.bestseller && d.category === "Combos & Meals"
    );
    return [...nonComboBestsellers, ...comboBestsellers].slice(0, 4);
  }, [groupedDishes]);

  const filterTabs = useMemo(() => ["All", "Bestsellers", ...categories], [categories]);

  const filteredMenu = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = groupedDishes.filter((dish) => {
      if (activeCategory === "Bestsellers" && !dish.bestseller) return false;
      if (
        activeCategory !== "All" &&
        activeCategory !== "Bestsellers" &&
        dish.category !== activeCategory
      ) {
        return false;
      }
      if (q) {
        const hay = `${dish.name} ${dish.description} ${dish.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (activeCategory === "All" && !q) {
      const rank = new Map(KITCHEN_FEATURED_IDS.map((id, i) => [id, i]));
      const featured: typeof list = [];
      const rest: typeof list = [];
      for (const dish of list) {
        if (dish.variants.some((v) => rank.has(v.id))) {
          featured.push(dish);
        } else {
          rest.push(dish);
        }
      }
      featured.sort((a, b) => {
        const aRank = rank.get(a.variants[0]?.id ?? "") ?? 999;
        const bRank = rank.get(b.variants[0]?.id ?? "") ?? 999;
        return aRank - bRank;
      });
      return [...featured, ...rest];
    }

    return list;
  }, [groupedDishes, activeCategory, search]);

  const visibleMenu = showAllHome || search.trim() ? filteredMenu : filteredMenu.slice(0, 6);

  const copyCoupon = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    showToast(`Coupon ${code} copied to clipboard`);
  };

  return (
    <div className="customer-theme has-mobile-bar">
      <SplashIntro logoSrc={logoSrc} brandName={settings.name} />

      {/* Sticky Header turning solid with backdrop blur on scroll */}
      <header className={`edem-header ${scrolled ? "scrolled" : ""}`}>
        <div className="container edem-nav-inner">
          <a href="#top" className="edem-brand">
            <span className="edem-brand-crest">
              <img src={logoSrc} alt={`${settings.name} logo`} />
            </span>
            <span className="edem-brand-wordmark">{settings.name}</span>
          </a>

          <nav className={`edem-nav-links ${mobileNavOpen ? "open" : ""}`} aria-label="Primary">
            <a href="#top" onClick={() => setMobileNavOpen(false)}>Home</a>
            <Link href="/about" onClick={() => setMobileNavOpen(false)}>About Us</Link>
            <Link href="/menu" onClick={() => setMobileNavOpen(false)}>Menu</Link>
            <a href="#offers" onClick={() => setMobileNavOpen(false)}>Offers</a>
            <a href="#reviews" onClick={() => setMobileNavOpen(false)}>Reviews</a>
            <Link href="/visit" onClick={() => setMobileNavOpen(false)}>Visit</Link>
            <a
              href={phoneHref}
              className="edem-nav-call-mobile"
              onClick={() => setMobileNavOpen(false)}
            >
              <Phone size={14} aria-hidden="true" />
              <span>Call {settings.phone}</span>
            </a>
          </nav>

          <div className="edem-nav-actions">
            <a href={phoneHref} className="edem-nav-call-btn">
              <Phone size={14} aria-hidden="true" />
              <span>{settings.phone}</span>
            </a>
            <button
              type="button"
              className="edem-nav-cart-btn"
              onClick={() => setCartOpen(true)}
              aria-label={`Open order cart (${cartItemCount} items)`}
            >
              <ShoppingBag size={16} aria-hidden="true" />
              <span className="edem-nav-cart-label">Cart</span>
              {cartItemCount > 0 && (
                <span className="edem-nav-cart-badge">{cartItemCount}</span>
              )}
            </button>
            <a
              href={zomatoHref}
              target="_blank"
              rel="noopener noreferrer"
              className="edem-nav-order-btn"
            >
              Order Now
            </a>
            <button
              type="button"
              className="edem-mobile-toggle"
              onClick={() => setMobileNavOpen((v) => !v)}
              aria-label={mobileNavOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileNavOpen}
            >
              {mobileNavOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
      </header>

      <main>
        {tableParam && (
          <div className="table-banner-wrap">
            <div className="container">
              <div className="table-banner">
                <span>
                  Welcome to <strong>Table {tableParam}</strong> at {settings.name}.
                </span>
                <Link href={`/menu?table=${encodeURIComponent(tableParam)}`} className="btn btn-sm btn-light">
                  Open Table {tableParam} QR Menu
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Scroll-Scrubbed & Framer Motion Hero Section */}
        <ScrollHeroVideo
          videoSrc={settings.heroVideoUrl || "/videos/hero-scroll.mp4"}
          posterSrc="/images/hero-kadhai.webp"
          zomatoHref={zomatoHref}
          swiggyHref={swiggyHref}
          phone={settings.phone}
          phoneHref={phoneHref}
          hours={settings.hours}
        />

        {/* Infinite Pure Veg Marquee Strip */}
        <div className="veg-marquee-strip" aria-hidden="true">
          <div className="veg-marquee-track">
            {[0, 1, 2, 3].map((group) => (
              <div key={group} className="veg-marquee-group">
                {MARQUEE_PHRASES.map((phrase) => (
                  <span key={`${group}-${phrase}`} className="veg-marquee-item">
                    <span>{phrase}</span>
                    <span className="veg-marquee-dot">•</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Guest Bestsellers Row BEFORE Full Menu */}
        <section id="bestsellers" className="section bestsellers-section" aria-label="Guest Bestsellers">
          <div className="container">
            <motion.div
              className="section-head"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <div>
                <div className="eyebrow">
                  <span className="veg-mark" aria-hidden="true" /> Most Ordered Classics
                </div>
                <h2 className="section-title">Kitchen Bestsellers</h2>
                <p className="section-desc">
                  Our most loved signature curries, slow-simmered lentils, and saffron biryani prepared fresh every service.
                </p>
              </div>
              <a
                href={zomatoHref}
                target="_blank"
                rel="noopener noreferrer"
                className="edem-btn-primary-outline"
              >
                Order Bestsellers on Zomato →
              </a>
            </motion.div>

            <div className="bestseller-grid">
              {bestsellers.map((dish, idx) => (
                <DishCard
                  key={`best-${dish.key}`}
                  dish={dish}
                  index={idx}
                  cart={cart}
                  onAddToCart={addToCart}
                  onUpdateCartQty={updateCartQty}
                />
              ))}
            </div>
          </div>
        </section>

        {/* Full Menu Explorer */}
        <section className="section edem-surface-alt" id="menu">
          <div className="container">
            <motion.div
              className="section-head"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <div>
                <div className="eyebrow">
                  <span className="veg-mark" aria-hidden="true" /> Pure Vegetarian Menu
                </div>
                <h2 className="section-title">From the Kitchen</h2>
                <p className="section-desc">
                  Explore all {groupedDishes.length} dishes across Quarter, Half &amp; Full portions.
                </p>
              </div>
              <Link href="/menu" className="edem-btn-primary-outline">
                Full Menu ({groupedDishes.length}) →
              </Link>
            </motion.div>

            <div className="menu-toolbar">
              <div className="category-pills" role="tablist" aria-label="Menu categories">
                {filterTabs.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`cat-pill ${activeCategory === cat ? "active" : ""}`}
                    onClick={() => setActiveCategory(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              <input
                type="search"
                className="menu-search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search paneer, dal, naan..."
                aria-label="Search menu dishes"
              />
            </div>

            <div className="menu-grid">
              {visibleMenu.length === 0 ? (
                <p style={{ gridColumn: "1 / -1", color: "var(--ink-muted)" }}>
                  No dishes match your filter. Try another category or search term.
                </p>
              ) : (
                visibleMenu.map((dish, idx) => (
                  <DishCard
                    key={dish.key}
                    dish={dish}
                    index={idx}
                    cart={cart}
                    onAddToCart={addToCart}
                    onUpdateCartQty={updateCartQty}
                  />
                ))
              )}
            </div>

            {filteredMenu.length > 6 && !search.trim() && (
              <div className="menu-more-bar">
                <button
                  type="button"
                  className="edem-btn-subtle-outline"
                  onClick={() => setShowAllHome((v) => !v)}
                >
                  {showAllHome ? "Show Less" : `Show All ${filteredMenu.length} Here`}
                </button>
                <Link href="/menu" className="edem-btn-sage">
                  Open Digital QR Menu →
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* Offers with Validity & Terms */}
        <section className="section" id="offers">
          <div className="container">
            <motion.div
              className="section-head"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <div>
                <div className="eyebrow">Dining Privileges</div>
                <h2 className="section-title">Offers &amp; Combos</h2>
              </div>
            </motion.div>
            <div className="offers-grid">
              {offers.map((offer, idx) => (
                <motion.div
                  key={offer.id}
                  className="offer-card"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                >
                  <div>
                    <span className="offer-badge">{offer.badge}</span>
                    <h3>{offer.title}</h3>
                    <p>{offer.description}</p>
                    <div className="offer-validity-box">
                      <span className="offer-validity">
                        <CalendarCheck2 size={13} aria-hidden="true" />
                        <span>{offer.validity || "Valid till 31 Dec 2026"}</span>
                      </span>
                      <span className="offer-terms">
                        {offer.terms || "Valid on dine-in & direct orders. One coupon per bill."}
                      </span>
                    </div>
                  </div>
                  <div className="coupon-row">
                    <span className="coupon-code">{offer.code}</span>
                    <button
                      type="button"
                      className="btn-copy"
                      onClick={() => copyCoupon(offer.code)}
                    >
                      Copy Code
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Customer Reviews Marquee */}
        <ReviewsSection />

        {/* Direct Order Banner — tightened gap above Gallery */}
        <section className="section section-order-compact edem-surface-alt" id="order">
          <div className="container">
            <motion.div
              className="order-banner"
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <div>
                <div className="eyebrow">Direct Delivery</div>
                <h2>Order {settings.name} at Home</h2>
                <p>
                  Fresh pure vegetarian meals delivered straight from our kitchen via our official Zomato and Swiggy storefronts.
                </p>
              </div>
              <div className="order-buttons-box">
                <a
                  className="btn btn-zomato btn-order-lg"
                  href={zomatoHref}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>
                    Order on <strong>Zomato</strong>
                  </span>
                  <span>↗</span>
                </a>
                <a
                  className="btn btn-swiggy btn-order-lg"
                  href={swiggyHref}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>
                    Order on <strong>Swiggy</strong>
                  </span>
                  <span>↗</span>
                </a>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Gallery */}
        <section className="section section-gallery-compact" id="gallery">
          <div className="container">
            <motion.div
              className="section-head"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <div>
                <div className="eyebrow">Culinary Craft</div>
                <h2 className="section-title">Inside the Kitchen</h2>
              </div>
            </motion.div>
            <div className="gallery-grid">
              {DEFAULT_GALLERY.map((item, idx) => (
                <motion.div
                  key={item.caption}
                  className="gallery-item"
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.45, delay: Math.min(idx * 0.06, 0.3) }}
                  onClick={() => setLightboxItem(item)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") setLightboxItem(item);
                  }}
                >
                  <img src={item.src} alt={item.caption} loading="lazy" />
                  <div className="gallery-caption">{item.caption}</div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Public Footer (no POS links) */}
      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <span className="edem-brand-crest">
              <img src={logoSrc} alt={`${settings.name} logo`} loading="lazy" />
            </span>
            <div>
              <strong
                style={{
                  color: "#f8f5ee",
                  fontFamily: "var(--font-display), Georgia, serif",
                  fontSize: "1.35rem"
                }}
              >
                {settings.name}
              </strong>
              <div className="footer-meta-lines">
                <span>{settings.address}</span>
                <span>Hours: {settings.hours} • Phone: {settings.phone} • FSSAI Lic. {settings.fssai}</span>
              </div>
            </div>
          </div>
          <div className="footer-links">
            <Link href="/menu">Digital Menu</Link>
            <Link href="/about">About Us</Link>
            <Link href="/visit">Visit Us</Link>
            <a href="#offers">Offers</a>
            <a href="#reviews">Reviews</a>
            <a href={instagramHref} target="_blank" rel="noopener noreferrer">
              {instagramHandle}
            </a>
            <a href={zomatoHref} target="_blank" rel="noopener noreferrer">
              Zomato
            </a>
            <a href={swiggyHref} target="_blank" rel="noopener noreferrer">
              Swiggy
            </a>
          </div>
        </div>
        <div className="container footer-bottom-bar">
          <span className="footer-bottom-pureveg">
            <span className="veg-mark" aria-hidden="true" />
            <span>{settings.tagline}</span>
          </span>
          <span className="footer-copyright">
            © 2026 {settings.name}. All rights reserved.
          </span>
        </div>
      </footer>

      {/* Mobile Sticky Bottom Bar: Call / WhatsApp / Order on Zomato (hidden when Cart Bar is active) */}
      {cartItemCount === 0 && (
        <div className="mobile-order-bar" aria-label="Quick mobile actions">
          <a href={phoneHref} className="mobile-bar-btn mobile-bar-call">
            <Phone size={15} aria-hidden="true" />
            <span>Call</span>
          </a>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mobile-bar-btn mobile-bar-whatsapp"
          >
            <MessageCircle size={15} aria-hidden="true" />
            <span>WhatsApp</span>
          </a>
          <a
            className="mobile-bar-btn mobile-bar-zomato"
            href={zomatoHref}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span>Order on Zomato</span>
          </a>
        </div>
      )}

      <FloatingCartBar
        itemCount={cartItemCount}
        subtotal={cartSubtotal}
        onOpenCart={() => setCartOpen(true)}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        offers={offers}
        settings={settings}
        defaultTableNo={tableParam}
        onUpdateQty={updateCartQty}
        onUpdateInstruction={updateCartInstruction}
        onRemoveItem={removeFromCart}
        onClearCart={clearCart}
        onPlaceOrder={(order) => {
          addOrder(order);
          showToast(`Order ${order.billNo} placed!`);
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

      {/* Gallery Lightbox */}
      {lightboxItem && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Photo preview"
          onClick={(e) => {
            if (e.target === e.currentTarget) setLightboxItem(null);
          }}
        >
          <div className="lightbox-inner">
            <img src={lightboxItem.src} alt={lightboxItem.caption} />
            <div className="lightbox-bar">
              <span>{lightboxItem.caption}</span>
              <button
                type="button"
                className="btn btn-sm btn-outline-light"
                onClick={() => setLightboxItem(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}
