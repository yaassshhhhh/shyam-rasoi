"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Instagram, MapPin, Menu, MessageCircle, Phone, X } from "lucide-react";
import { useSyamStore } from "@/hooks/useSyamStore";
import { safeExternalUrl } from "@/lib/billing";
import { QrCodeSvg } from "./QrCodeSvg";

export function VisitPageView() {
  const { settings } = useSyamStore();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [qrUrl, setQrUrl] = useState(`https://${settings.domain || "shyamrasoi.in"}/menu`);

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
  const directionsHref =
    "https://www.google.com/maps/search/?api=1&query=Shyam+Rasoi+RZ-75F+Main+Sagarpur+New+Delhi+110046";
  const mapEmbedUrl =
    "https://maps.google.com/maps?q=Shyam+Rasoi+RZ-75F+Main+Sagarpur+New+Delhi+110046&t=&z=15&ie=UTF8&iwloc=&output=embed";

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
    if (typeof window !== "undefined" && window.location.protocol.startsWith("http")) {
      setQrUrl(`${window.location.origin}/menu`);
    } else {
      setQrUrl(`https://${settings.domain || "shyamrasoi.in"}/menu`);
    }
  }, [settings.domain]);

  return (
    <div className="customer-theme has-mobile-bar">
      <header className="edem-header scrolled">
        <div className="container edem-nav-inner">
          <Link href="/" className="edem-brand">
            <span className="edem-brand-crest">
              <img src={logoSrc} alt={`${settings.name} logo`} />
            </span>
            <span className="edem-brand-wordmark">{settings.name}</span>
          </Link>

          <nav className={`edem-nav-links ${mobileNavOpen ? "open" : ""}`} aria-label="Primary">
            <Link href="/" onClick={() => setMobileNavOpen(false)}>Home</Link>
            <Link href="/about" onClick={() => setMobileNavOpen(false)}>About Us</Link>
            <Link href="/menu" onClick={() => setMobileNavOpen(false)}>Menu</Link>
            <Link href="/#offers" onClick={() => setMobileNavOpen(false)}>Offers</Link>
            <Link href="/#reviews" onClick={() => setMobileNavOpen(false)}>Reviews</Link>
            <Link href="/visit" onClick={() => setMobileNavOpen(false)} style={{ color: "#f4b860" }}>
              Visit
            </Link>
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

      <main style={{ paddingTop: "4.6rem" }}>
        <section className="section edem-surface-alt" id="visit">
          <div className="container">
            <motion.div
              className="visit-grid"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <div>
                <div className="eyebrow">Visit Us</div>
                <h1 className="section-title" style={{ marginBottom: "1rem" }}>
                  Dine at {settings.name}
                </h1>
                <p className="edem-visit-details">
                  <strong>Address:</strong> {settings.address}
                  <br />
                  <strong>Hours:</strong> {settings.hours}
                  <br />
                  <strong>Phone:</strong> <a href={phoneHref}>{settings.phone}</a>
                  <br />
                  <strong>Instagram:</strong>{" "}
                  <a href={instagramHref} target="_blank" rel="noopener noreferrer">
                    {instagramHandle} ↗
                  </a>
                </p>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
                  <a
                    className="edem-btn-primary"
                    href={directionsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <MapPin size={15} aria-hidden="true" />
                    Get Directions
                  </a>
                  <a className="edem-btn-sage" href={phoneHref}>
                    <Phone size={15} aria-hidden="true" />
                    Call Restaurant
                  </a>
                  <a
                    className="edem-btn-subtle-outline"
                    href={instagramHref}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Instagram size={15} aria-hidden="true" />
                    Instagram
                  </a>
                </div>
              </div>

              <div className="visit-card">
                <div className="qr-frame">
                  <QrCodeSvg value={qrUrl} size={136} />
                </div>
                <div>
                  <div className="eyebrow" style={{ marginBottom: "0.25rem" }}>
                    Table QR Menu
                  </div>
                  <h2
                    style={{
                      margin: "0 0 0.4rem",
                      fontFamily: "var(--font-display), Georgia, serif",
                      fontSize: "1.55rem"
                    }}
                  >
                    Scan for Digital Menu
                  </h2>
                  <p style={{ margin: "0 0 0.85rem", fontSize: "0.86rem", color: "var(--ink-muted)" }}>
                    Scan this QR code on your phone to browse every dish, portion size, and current offer.
                  </p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "0.9rem" }}>
                    <Link href="/menu" className="edem-link-accent">
                      Preview QR Menu →
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Google Map Embed */}
            <div className="visit-map-wrap">
              <iframe
                title="Shyam Rasoi Sagarpur Google Map"
                src={mapEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.85rem", marginTop: "1.75rem" }}>
              <Link href="/" className="edem-btn-subtle-outline">
                ← Back to Home
              </Link>
              <Link href="/menu" className="edem-btn-outline">
                Digital Menu →
              </Link>
            </div>
          </div>
        </section>
      </main>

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
            <Link href="/">Home</Link>
            <Link href="/about">About Us</Link>
            <Link href="/menu">Digital Menu</Link>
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
    </div>
  );
}
