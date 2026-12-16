"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, MotionConfig, useScroll, useTransform } from "framer-motion";
import { Clock, Flame, Phone, ShieldCheck, Sparkles, Star } from "lucide-react";

interface ScrollHeroVideoProps {
  videoSrc?: string;
  posterSrc?: string;
  zomatoHref: string;
  swiggyHref: string;
  phone: string;
  phoneHref: string;
  hours: string;
}

const TOTAL_FRAMES = 64;
const KICKER_TEXT = "Welcome to";
const BRAND_TEXT = "Shyam Rasoi";

const letterVariants = {
  hidden: { opacity: 0, y: 18 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: 0.14 + i * 0.028,
      duration: 0.4,
      ease: [0.22, 1, 0.36, 1] as const
    }
  })
};

function frameUrl(folder: "hero" | "kadhai" | "butter-masala", index: number): string {
  const num = String(Math.min(TOTAL_FRAMES, Math.max(1, index + 1))).padStart(3, "0");
  return `/frames/${folder}/frame-${num}.jpg`;
}

function drawFrameSequence(
  canvas: HTMLCanvasElement | null,
  frames: Array<HTMLImageElement | null>,
  desiredIdx: number,
  lastDrawnRef: { current: number }
) {
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const clamped = Math.max(0, Math.min(TOTAL_FRAMES - 1, desiredIdx));
  let img = frames[clamped];

  if (!img || !img.complete || img.naturalWidth === 0) {
    for (let offset = 1; offset < TOTAL_FRAMES; offset++) {
      const left = clamped - offset >= 0 ? frames[clamped - offset] : null;
      if (left && left.complete && left.naturalWidth > 0) {
        img = left;
        break;
      }
      const right = clamped + offset < TOTAL_FRAMES ? frames[clamped + offset] : null;
      if (right && right.complete && right.naturalWidth > 0) {
        img = right;
        break;
      }
    }
  }

  if (img && img.complete && img.naturalWidth > 0) {
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    lastDrawnRef.current = clamped;
  }
}

export function ScrollHeroVideo({
  zomatoHref,
  swiggyHref,
  phone,
  phoneHref,
  hours
}: ScrollHeroVideoProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);

  // Canvas refs for seamless 3-stage scroll scrub (Intro Pan -> Kadhai Paneer -> Butter Masala)
  const heroCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const kadhaiCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const makhaniCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const heroFramesRef = useRef<Array<HTMLImageElement | null>>(new Array(TOTAL_FRAMES).fill(null));
  const kadhaiFramesRef = useRef<Array<HTMLImageElement | null>>(new Array(TOTAL_FRAMES).fill(null));
  const makhaniFramesRef = useRef<Array<HTMLImageElement | null>>(new Array(TOTAL_FRAMES).fill(null));

  const heroTargetRef = useRef(0);
  const kadhaiTargetRef = useRef(0);
  const makhaniTargetRef = useRef(0);

  const heroSmoothRef = useRef(0);
  const kadhaiSmoothRef = useRef(0);
  const makhaniSmoothRef = useRef(0);

  const heroLastRef = useRef(-1);
  const kadhaiLastRef = useRef(-1);
  const makhaniLastRef = useRef(-1);

  const [heroReady, setHeroReady] = useState(false);
  const [kadhaiReady, setKadhaiReady] = useState(false);
  const [makhaniReady, setMakhaniReady] = useState(false);
  const [activeAct, setActiveAct] = useState<0 | 1 | 2>(0);

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"]
  });

  // Seamless GPU crossfades & motion between chapters
  const introLayerOpacity = useTransform(scrollYProgress, [0, 0.2, 0.3], [1, 1, 0]);
  const kadhaiLayerOpacity = useTransform(scrollYProgress, [0.18, 0.28, 0.56, 0.66], [0, 1, 1, 0]);
  const makhaniLayerOpacity = useTransform(scrollYProgress, [0.54, 0.65, 1], [0, 1, 1]);

  const introScale = useTransform(scrollYProgress, [0, 0.3], [1.0, 1.08]);
  const kadhaiScale = useTransform(scrollYProgress, [0.2, 0.64], [1.04, 1.0]);
  const makhaniScale = useTransform(scrollYProgress, [0.56, 1.0], [1.05, 1.0]);

  // Overlay text choreography
  const introTextOpacity = useTransform(scrollYProgress, [0, 0.14, 0.24], [1, 1, 0]);
  const introTextY = useTransform(scrollYProgress, [0, 0.24], [0, -36]);

  const kadhaiCardOpacity = useTransform(scrollYProgress, [0.24, 0.32, 0.53, 0.61], [0, 1, 1, 0]);
  const kadhaiCardY = useTransform(scrollYProgress, [0.24, 0.33, 0.61], [28, 0, -24]);

  const makhaniCardOpacity = useTransform(scrollYProgress, [0.6, 0.68, 0.94, 1], [0, 1, 1, 0.85]);
  const makhaniCardY = useTransform(scrollYProgress, [0.6, 0.69], [28, 0]);

  useEffect(() => {
    let cancelled = false;

    const preloadSequence = (
      folder: "hero" | "kadhai" | "butter-masala",
      framesArr: Array<HTMLImageElement | null>,
      canvasRef: { current: HTMLCanvasElement | null },
      lastRef: { current: number },
      onReady: () => void
    ) => {
      const loadOne = (idx: number) => {
        const img = new window.Image();
        img.decoding = "async";
        img.onload = () => {
          if (cancelled) return;
          framesArr[idx] = img;
          if (idx === 0) {
            onReady();
            drawFrameSequence(canvasRef.current, framesArr, 0, lastRef);
          }
        };
        img.src = frameUrl(folder, idx);
      };

      loadOne(0);
      for (let i = 1; i < TOTAL_FRAMES; i++) {
        loadOne(i);
      }
    };

    preloadSequence("hero", heroFramesRef.current, heroCanvasRef, heroLastRef, () =>
      setHeroReady(true)
    );
    preloadSequence("kadhai", kadhaiFramesRef.current, kadhaiCanvasRef, kadhaiLastRef, () =>
      setKadhaiReady(true)
    );
    preloadSequence("butter-masala", makhaniFramesRef.current, makhaniCanvasRef, makhaniLastRef, () =>
      setMakhaniReady(true)
    );

    const updateTargets = () => {
      const track = trackRef.current;
      if (!track) return;
      const rect = track.getBoundingClientRect();
      const scrollable = Math.max(1, track.offsetHeight - window.innerHeight);
      const p = Math.max(0, Math.min(1, -rect.top / scrollable));

      // Intro scrubs 0 -> 0.28
      const introP = Math.max(0, Math.min(1, p / 0.28));
      heroTargetRef.current = introP * (TOTAL_FRAMES - 1);

      // Kadhai Paneer scrubs 0.22 -> 0.62
      const kadhaiP = Math.max(0, Math.min(1, (p - 0.22) / 0.4));
      kadhaiTargetRef.current = kadhaiP * (TOTAL_FRAMES - 1);

      // Paneer Butter Masala scrubs 0.58 -> 0.98
      const makhaniP = Math.max(0, Math.min(1, (p - 0.58) / 0.4));
      makhaniTargetRef.current = makhaniP * (TOTAL_FRAMES - 1);

      setActiveAct(p < 0.25 ? 0 : p < 0.6 ? 1 : 2);
    };

    let rafId = 0;
    const tick = () => {
      const stepSmooth = (
        target: number,
        smoothRef: { current: number },
        canvas: HTMLCanvasElement | null,
        frames: Array<HTMLImageElement | null>,
        lastRef: { current: number }
      ) => {
        const next = smoothRef.current + (target - smoothRef.current) * 0.24;
        smoothRef.current = Math.abs(target - next) < 0.01 ? target : next;
        const desiredIdx = Math.round(smoothRef.current);
        if (desiredIdx !== lastRef.current) {
          drawFrameSequence(canvas, frames, desiredIdx, lastRef);
        }
      };

      stepSmooth(
        heroTargetRef.current,
        heroSmoothRef,
        heroCanvasRef.current,
        heroFramesRef.current,
        heroLastRef
      );
      stepSmooth(
        kadhaiTargetRef.current,
        kadhaiSmoothRef,
        kadhaiCanvasRef.current,
        kadhaiFramesRef.current,
        kadhaiLastRef
      );
      stepSmooth(
        makhaniTargetRef.current,
        makhaniSmoothRef,
        makhaniCanvasRef.current,
        makhaniFramesRef.current,
        makhaniLastRef
      );

      rafId = window.requestAnimationFrame(tick);
    };

    updateTargets();
    window.addEventListener("scroll", updateTargets, { passive: true });
    window.addEventListener("resize", updateTargets, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      window.removeEventListener("scroll", updateTargets);
      window.removeEventListener("resize", updateTargets);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  const kickerChars = Array.from(KICKER_TEXT);
  const brandChars = Array.from(BRAND_TEXT);
  const totalChars = kickerChars.length + brandChars.length;
  const actionsDelay = 0.2 + totalChars * 0.028;

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="top"
        ref={trackRef}
        className="hero-story-track"
        aria-label="Welcome to Shyam Rasoi — Kitchen Craft Story"
      >
        <div className="scroll-hero-sticky">
          {/* Layer 1: Hero Pan Sequence */}
          <motion.div
            className="scroll-hero-bg-layer"
            style={{ opacity: introLayerOpacity, scale: introScale }}
            aria-hidden="true"
          >
            <canvas
              ref={heroCanvasRef}
              width={1280}
              height={720}
              className={`scroll-hero-full-canvas ${heroReady ? "is-ready" : ""}`}
            />
            {!heroReady && (
              <img src="/frames/hero/frame-001.jpg" alt="" className="scroll-hero-full-fallback" />
            )}
          </motion.div>

          {/* Layer 2: Kadhai Paneer Assembly Sequence (seamless crossfade) */}
          <motion.div
            className="scroll-hero-bg-layer"
            style={{ opacity: kadhaiLayerOpacity, scale: kadhaiScale }}
            aria-hidden="true"
          >
            <canvas
              ref={kadhaiCanvasRef}
              width={1280}
              height={720}
              className={`scroll-hero-full-canvas hero-recipe-canvas ${kadhaiReady ? "is-ready" : ""}`}
            />
          </motion.div>

          {/* Layer 3: Paneer Butter Masala Brass Thali Assembly Sequence */}
          <motion.div
            className="scroll-hero-bg-layer"
            style={{ opacity: makhaniLayerOpacity, scale: makhaniScale }}
            aria-hidden="true"
          >
            <canvas
              ref={makhaniCanvasRef}
              width={1280}
              height={720}
              className={`scroll-hero-full-canvas hero-recipe-canvas ${makhaniReady ? "is-ready" : ""}`}
            />
          </motion.div>

          {/* Unified Cinematic Scrim */}
          <div className="scroll-hero-full-vignette" aria-hidden="true" />

          {/* ACT 0: Hero Center Intro */}
          <motion.div
            className="container scroll-hero-center-overlay hero-center-content hero-act-layer"
            style={{
              opacity: introTextOpacity,
              y: introTextY,
              pointerEvents: activeAct === 0 ? "auto" : "none"
            }}
          >
            <motion.div
              className="hero-eyebrow-pill"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08 }}
            >
              <span className="veg-mark" aria-hidden="true" />
              <span>100% Pure Vegetarian Kitchen • Sagarpur, New Delhi</span>
            </motion.div>

            <h1
              className="scroll-hero-title scroll-hero-title-glow"
              aria-label="Welcome to Shyam Rasoi"
            >
              <span className="scroll-hero-kicker" aria-hidden="true">
                {kickerChars.map((ch, idx) => (
                  <motion.span
                    key={`k-${idx}`}
                    custom={idx}
                    variants={letterVariants}
                    initial="hidden"
                    animate="visible"
                    style={{ display: "inline-block", whiteSpace: ch === " " ? "pre" : "normal" }}
                  >
                    {ch}
                  </motion.span>
                ))}
              </span>
              <span className="scroll-hero-brand" aria-hidden="true">
                {brandChars.map((ch, idx) => (
                  <motion.span
                    key={`b-${idx}`}
                    custom={kickerChars.length + idx}
                    variants={letterVariants}
                    initial="hidden"
                    animate="visible"
                    className="hero-brand-char"
                    style={{ display: "inline-block", whiteSpace: ch === " " ? "pre" : "normal" }}
                  >
                    {ch}
                  </motion.span>
                ))}
              </span>
            </h1>

            <motion.p
              className="scroll-hero-tagline"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: actionsDelay - 0.08 }}
            >
              Scroll slowly to watch our kitchen craft fresh Kadhai Paneer and velvety Paneer Butter Masala step by step.
            </motion.p>

            <motion.div
              className="edem-hero-actions scroll-hero-actions-centered"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: actionsDelay }}
            >
              <a
                href={zomatoHref}
                target="_blank"
                rel="noopener noreferrer"
                className="edem-btn-primary"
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
              <a href="#bestsellers" className="edem-btn-ghost">
                Explore Menu
              </a>
            </motion.div>

            <motion.div
              className="hero-trust-badges"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: actionsDelay + 0.16 }}
            >
              <span className="hero-trust-pill">
                <ShieldCheck size={15} aria-hidden="true" />
                <span>100% Pure Veg</span>
              </span>
              <span className="hero-trust-pill">
                <span className="hero-stars" aria-hidden="true">
                  <Star size={13} fill="#f4b860" stroke="#f4b860" />
                  <Star size={13} fill="#f4b860" stroke="#f4b860" />
                  <Star size={13} fill="#f4b860" stroke="#f4b860" />
                  <Star size={13} fill="#f4b860" stroke="#f4b860" />
                  <Star size={13} fill="#f4b860" stroke="#f4b860" />
                </span>
                <span>4.9 ★ Guest Favorite</span>
              </span>
              <span className="hero-trust-pill">
                <Clock size={15} aria-hidden="true" />
                <span>{hours} • Open Daily</span>
              </span>
              <a href={phoneHref} className="hero-trust-pill hero-trust-phone">
                <Phone size={15} aria-hidden="true" />
                <span>{phone}</span>
              </a>
            </motion.div>
          </motion.div>

          {/* ACT 1: Kadhai Paneer — Centered Borderless Glowing Quote & Recipe */}
          <motion.div
            className="container hero-recipe-center-overlay"
            style={{
              opacity: kadhaiCardOpacity,
              y: kadhaiCardY,
              pointerEvents: activeAct === 1 ? "auto" : "none"
            }}
          >
            <div className="hero-recipe-glow-wrap">
              <div className="hero-recipe-eyebrow">
                <Flame size={14} aria-hidden="true" />
                <span>Recipe Story 01 • Roasted in Cast-Iron Kadhai</span>
              </div>
              <h2 className="hero-recipe-title hero-recipe-glow">Kadhai Paneer</h2>
              <blockquote className="hero-recipe-quote">
                &ldquo;Great kadhai paneer is never rushed — whole roasted coriander, crisp bell peppers, and soft paneer meet over high iron flame.&rdquo;
              </blockquote>
              <p className="hero-recipe-notes">
                Crushed Coriander &amp; Peppercorns • Red &amp; Green Capsicum • Onion-Tomato Bhuna • Fresh Malai Paneer &amp; Ginger
              </p>
              <div className="hero-recipe-actions">
                <span className="hero-recipe-price">Half ₹240 · Full ₹360</span>
                <a
                  href={zomatoHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="edem-btn-primary hero-recipe-cta"
                >
                  Order Kadhai Paneer ↗
                </a>
              </div>
            </div>
          </motion.div>

          {/* ACT 2: Paneer Butter Masala — Centered Borderless Glowing Quote & Recipe */}
          <motion.div
            className="container hero-recipe-center-overlay"
            style={{
              opacity: makhaniCardOpacity,
              y: makhaniCardY,
              pointerEvents: activeAct === 2 ? "auto" : "none"
            }}
          >
            <div className="hero-recipe-glow-wrap">
              <div className="hero-recipe-eyebrow">
                <Sparkles size={14} aria-hidden="true" />
                <span>Recipe Story 02 • Brass Platter Signature</span>
              </div>
              <h2 className="hero-recipe-title hero-recipe-glow">Paneer Butter Masala</h2>
              <blockquote className="hero-recipe-quote">
                &ldquo;Simmered slowly with vine-ripened tomatoes, cashew cream, fragrant kasuri methi, and fluffy steamed basmati.&rdquo;
              </blockquote>
              <p className="hero-recipe-notes">
                Tomato &amp; Cashew Velvet • Golden White Butter • Crushed Kasuri Methi • Long-Grain Basmati &amp; Cream Swirl
              </p>
              <div className="hero-recipe-actions">
                <span className="hero-recipe-price">100% Pure Veg Kitchen</span>
                <Link href="/menu" className="edem-btn-primary hero-recipe-cta">
                  Browse Full Menu →
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
}
