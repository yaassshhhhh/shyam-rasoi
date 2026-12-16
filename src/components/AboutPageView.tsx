"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, MessageCircle, Phone, X } from "lucide-react";
import { useSyamStore } from "@/hooks/useSyamStore";
import { safeExternalUrl } from "@/lib/billing";
import { AboutSection } from "./AboutSection";

export function AboutPageView() {
  const { settings } = useSyamStore();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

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
            <Link href="/about" onClick={() => setMobileNavOpen(false)} style={{ color: "#f4b860" }}>
              About Us
            </Link>
            <Link href="/menu" onClick={() => setMobileNavOpen(false)}>Menu</Link>
            <Link href="/#offers" onClick={() => setMobileNavOpen(false)}>Offers</Link>
            <Link href="/#reviews" onClick={() => setMobileNavOpen(false)}>Reviews</Link>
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
        <AboutSection />

        <section className="section" style={{ paddingTop: "2rem", paddingBottom: "3.5rem" }}>
          <div className="container" style={{ display: "flex", flexWrap: "wrap", gap: "0.85rem" }}>
            <Link href="/menu" className="edem-btn-primary">
              Explore Full Menu →
            </Link>
            <a
              href={zomatoHref}
              target="_blank"
              rel="noopener noreferrer"
              className="edem-btn-outline"
            >
              Order on Zomato
            </a>
            <a
              href={swiggyHref}
              target="_blank"
              rel="noopener noreferrer"
              className="edem-btn-outline"
            >
              Order on Swiggy
            </a>
            <Link href="/" className="edem-btn-subtle-outline">
              ← Back to Home
            </Link>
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
            <Link href="/menu">Digital Menu</Link>
            <Link href="/visit">Visit Us</Link>
            <Link href="/#offers">Offers</Link>
            <a href={instagramHref} target="_blank" rel="noopener noreferrer">
              Instagram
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
