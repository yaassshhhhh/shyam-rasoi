"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

interface SplashIntroProps {
  logoSrc?: string;
  brandName?: string;
}

export function SplashIntro({
  logoSrc = "/images/logo.jpg",
  brandName = "Shyam Rasoi"
}: SplashIntroProps) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), 950);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="splash-intro hide-print"
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.25, ease: "easeOut" } }}
          aria-hidden="true"
        >
          <div className="splash-center">
            <div className="splash-steam-group">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="splash-steam-wisp"
                  initial={{ opacity: 0, y: 14, scaleX: 0.7 }}
                  animate={{
                    opacity: [0, 0.75, 0],
                    y: [-4, -36 - i * 6],
                    scaleX: [0.8, 1.35]
                  }}
                  transition={{
                    duration: 0.9,
                    delay: i * 0.14,
                    ease: "easeOut"
                  }}
                />
              ))}
            </div>

            <motion.div
              className="splash-logo-ring"
              initial={{ scale: 0.84, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <img src={logoSrc} alt={brandName} />
            </motion.div>

            <motion.div
              className="splash-title"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.18 }}
            >
              {brandName}
            </motion.div>
            <motion.div
              className="splash-sub"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.35, delay: 0.3 }}
            >
              100% Pure Vegetarian Kitchen
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
