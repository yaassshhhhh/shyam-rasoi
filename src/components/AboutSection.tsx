"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import { Flame, HeartHandshake, ShieldCheck } from "lucide-react";

interface AnimatedCounterProps {
  target: number;
  suffix?: string;
  label: string;
}

function AnimatedCounter({ target, suffix = "", label }: AnimatedCounterProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const inView = useInView(ref, { once: true, margin: "0px" });
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    const duration = 1100;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(target * eased));
      if (progress < 1) {
        raf = window.requestAnimationFrame(step);
      }
    };

    raf = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(raf);
  }, [inView, target]);

  return (
    <div ref={ref} className="about-counter-card">
      <div className="about-counter-val">
        {value}
        <span>{suffix}</span>
      </div>
      <div className="about-counter-label">{label}</div>
    </div>
  );
}

export function AboutSection() {
  return (
    <section id="about" className="section about-section" aria-label="Our Story">
      <div className="container">
        <div className="about-grid">
          {/* Left: Portrait Kitchen / Chef Image */}
          <motion.div
            className="about-media-wrap"
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="about-portrait-frame">
              <img
                src="/images/about-chef.webp"
                alt="Chef tossing sizzling North Indian spices in wok at Shyam Rasoi kitchen"
                loading="eager"
              />
              <div className="about-portrait-badge">
                <Flame size={15} aria-hidden="true" />
                <span>Freshly Cooked to Order</span>
              </div>
            </div>
          </motion.div>

          {/* Right: Story Text & Values */}
          <motion.div
            className="about-story-col"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="eyebrow">Our Story</div>
            <h2 className="section-title">A Neighbourhood Kitchen Built on Honest North Indian Craft</h2>
            <p className="about-lead">
              At <strong>Shyam Rasoi</strong> in Main Sagarpur, every handi of dal, kadhai curry,
              and stuffed naan begins with whole roasted spices, farm-fresh paneer, and zero shortcuts.
            </p>
            <p className="about-body">
              Our 100% pure vegetarian kitchen operates on dedicated vegetarian tandoors and woks so
              families, elders, and Jain guests dine with complete peace of mind — whether seated at
              our tables or ordering piping hot bowls home.
            </p>

            <div className="about-pillars">
              <div className="about-pillar">
                <ShieldCheck size={18} aria-hidden="true" />
                <span>Dedicated 100% Pure Veg &amp; Jain-Friendly Preparation</span>
              </div>
              <div className="about-pillar">
                <HeartHandshake size={18} aria-hidden="true" />
                <span>Generous Portions &amp; Homestyle Gravy Balance</span>
              </div>
            </div>

            {/* Animated Counters Below */}
            <div className="about-counters-grid">
              <AnimatedCounter target={59} suffix="+" label="Dishes" />
              <AnimatedCounter target={100} suffix="%" label="Pure Veg" />
              <AnimatedCounter target={7} suffix=" Days" label="Days Open" />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
