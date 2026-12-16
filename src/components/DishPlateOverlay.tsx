"use client";

import { AnimatePresence, motion } from "framer-motion";

export type IngredientLevel = 0 | 1 | 2;

export interface PlateActionNotice {
  id: string;
  label: string;
  kind: "add" | "remove" | "restore";
  seq: number;
}

interface DishPlateOverlayProps {
  levels: Record<string, IngredientLevel>;
  visible: boolean;
  lastAction?: PlateActionNotice | null;
}

const PIECE_SPRING = {
  type: "spring" as const,
  stiffness: 340,
  damping: 22
};

export function DishPlateOverlay({
  levels,
  visible,
  lastAction
}: DishPlateOverlayProps) {
  if (!visible) return null;

  const lvl = (id: string): IngredientLevel => levels[id] ?? 1;

  return (
    <div className="mob-plate-overlay" aria-hidden="true">
      <svg
        viewBox="0 0 240 240"
        className="mob-plate-svg"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <filter id="ingShadow" x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="2.5" stdDeviation="2.2" floodColor="#05080b" floodOpacity="0.62" />
          </filter>
          <linearGradient id="paneerGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fffbeb" />
            <stop offset="65%" stopColor="#fde68a" />
            <stop offset="100%" stopColor="#d97706" />
          </linearGradient>
          <linearGradient id="butterGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="100%" stopColor="#f59e0b" />
          </linearGradient>
        </defs>

        {/* Cream Swirls */}
        <AnimatePresence>
          {lvl("cream") >= 1 && (
            <motion.path
              key="cream-1"
              d="M78 122 C88 94, 146 92, 152 122 C156 144, 114 156, 98 136"
              stroke="rgba(255, 251, 245, 0.9)"
              strokeWidth="4.2"
              strokeLinecap="round"
              filter="url(#ingShadow)"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.92 }}
              exit={{ pathLength: 0, opacity: 0 }}
              transition={{ duration: 0.38, ease: "easeOut" }}
            />
          )}
          {lvl("cream") >= 2 && (
            <motion.path
              key="cream-2"
              d="M64 114 C74 70, 168 68, 174 118 C178 158, 112 178, 82 150"
              stroke="rgba(255, 255, 255, 0.95)"
              strokeWidth="4.6"
              strokeLinecap="round"
              strokeDasharray="24 6 42 5"
              filter="url(#ingShadow)"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 0.96 }}
              exit={{ pathLength: 0, opacity: 0 }}
              transition={{ duration: 0.42, ease: "easeOut" }}
            />
          )}
        </AnimatePresence>

        {/* Onion Rings */}
        <AnimatePresence>
          {(
            [
              { key: "onion-1", min: 1, cx: 68, cy: 108, r: 10, rot: -18 },
              { key: "onion-2", min: 1, cx: 162, cy: 112, r: 9.5, rot: 25 },
              { key: "onion-3", min: 2, cx: 98, cy: 154, r: 10.5, rot: 12 },
              { key: "onion-4", min: 2, cx: 138, cy: 66, r: 9.5, rot: -32 }
            ] as const
          ).map((item, idx) =>
            lvl("onion") >= item.min ? (
              <g key={item.key} transform={`translate(${item.cx}, ${item.cy}) rotate(${item.rot})`}>
                <motion.g
                  filter="url(#ingShadow)"
                  initial={{ opacity: 0, scale: 0.25, y: -22 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.25, y: -18 }}
                  transition={{ ...PIECE_SPRING, delay: idx * 0.03 }}
                >
                  <ellipse
                    cx="0"
                    cy="0"
                    rx={item.r}
                    ry={item.r * 0.72}
                    stroke="#f3e8ff"
                    strokeWidth="2.8"
                  />
                  <ellipse
                    cx="0"
                    cy="0"
                    rx={item.r * 0.65}
                    ry={item.r * 0.45}
                    stroke="#c084fc"
                    strokeWidth="1.6"
                  />
                </motion.g>
              </g>
            ) : null
          )}
        </AnimatePresence>

        {/* Capsicum Chunks */}
        <AnimatePresence>
          {(
            [
              { key: "cap-1", min: 1, x: 134, y: 156, rot: 18 },
              { key: "cap-2", min: 1, x: 64, y: 128, rot: -22 },
              { key: "cap-3", min: 2, x: 168, y: 126, rot: 35 },
              { key: "cap-4", min: 2, x: 96, y: 68, rot: -14 }
            ] as const
          ).map((item, idx) =>
            lvl("capsicum") >= item.min ? (
              <g key={item.key} transform={`translate(${item.x}, ${item.y}) rotate(${item.rot})`}>
                <motion.g
                  filter="url(#ingShadow)"
                  initial={{ opacity: 0, scale: 0.25, y: -24 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.2, y: -20 }}
                  transition={{ ...PIECE_SPRING, delay: idx * 0.03 }}
                >
                  <rect
                    x="-7"
                    y="-5"
                    width="14"
                    height="10"
                    rx="3.2"
                    fill="#22c55e"
                    stroke="#86efac"
                    strokeWidth="1.2"
                  />
                </motion.g>
              </g>
            ) : null
          )}
        </AnimatePresence>

        {/* Roasted Garlic Slices */}
        <AnimatePresence>
          {(
            [
              { key: "gar-1", min: 1, x: 86, y: 146, rot: 22 },
              { key: "gar-2", min: 1, x: 152, y: 152, rot: -26 },
              { key: "gar-3", min: 2, x: 74, y: 74, rot: 10 },
              { key: "gar-4", min: 2, x: 164, y: 84, rot: -15 }
            ] as const
          ).map((item, idx) =>
            lvl("garlic") >= item.min ? (
              <g key={item.key} transform={`translate(${item.x}, ${item.y}) rotate(${item.rot})`}>
                <motion.g
                  filter="url(#ingShadow)"
                  initial={{ opacity: 0, scale: 0.2, y: -20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.2, y: -18 }}
                  transition={{ ...PIECE_SPRING, delay: idx * 0.03 }}
                >
                  <path
                    d="M-6 2 C-5 -6, 5 -6, 6 2 C4 5, -4 5, -6 2 Z"
                    fill="#fef3c7"
                    stroke="#d97706"
                    strokeWidth="1.2"
                  />
                </motion.g>
              </g>
            ) : null
          )}
        </AnimatePresence>

        {/* Paneer Cubes */}
        <AnimatePresence>
          {(
            [
              { key: "pan-1", min: 1, x: 78, y: 88, s: 1, rot: -14 },
              { key: "pan-2", min: 1, x: 154, y: 134, s: 0.95, rot: 16 },
              { key: "pan-3", min: 2, x: 118, y: 74, s: 1.08, rot: 8 },
              { key: "pan-4", min: 2, x: 108, y: 126, s: 1.12, rot: -10 },
              { key: "pan-5", min: 2, x: 144, y: 94, s: 1.04, rot: 24 }
            ] as const
          ).map((item, idx) =>
            lvl("paneer") >= item.min ? (
              <g key={item.key} transform={`translate(${item.x}, ${item.y}) rotate(${item.rot})`}>
                <motion.g
                  filter="url(#ingShadow)"
                  initial={{ opacity: 0, scale: 0.25, y: -26 }}
                  animate={{ opacity: 1, scale: item.s, y: 0 }}
                  exit={{ opacity: 0, scale: 0.2, y: -20 }}
                  transition={{ ...PIECE_SPRING, delay: idx * 0.035 }}
                >
                  <rect
                    x="-9"
                    y="-9"
                    width="18"
                    height="18"
                    rx="4"
                    fill="url(#paneerGrad)"
                    stroke="#fef3c7"
                    strokeWidth="1.2"
                  />
                  <path
                    d="M-5 -5 L5 -5"
                    stroke="#ffffff"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    opacity="0.65"
                  />
                </motion.g>
              </g>
            ) : null
          )}
        </AnimatePresence>

        {/* Melting Butter Pats */}
        <AnimatePresence>
          {lvl("butter") >= 1 && (
            <g key="but-1" transform="translate(122, 108) rotate(-12)">
              <motion.g
                filter="url(#ingShadow)"
                initial={{ opacity: 0, scale: 0.25, y: -26 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.25, y: -18 }}
                transition={PIECE_SPRING}
              >
                <rect
                  x="-10"
                  y="-8"
                  width="20"
                  height="16"
                  rx="3.5"
                  fill="url(#butterGrad)"
                  stroke="#fef9c3"
                  strokeWidth="1.3"
                />
                <circle cx="-3" cy="-2" r="2.2" fill="#ffffff" opacity="0.55" />
              </motion.g>
            </g>
          )}
          {lvl("butter") >= 2 && (
            <g key="but-2" transform="translate(106, 98) rotate(14)">
              <motion.g
                filter="url(#ingShadow)"
                initial={{ opacity: 0, scale: 0.3, y: -30 }}
                animate={{ opacity: 1, scale: 1.1, y: 0 }}
                exit={{ opacity: 0, scale: 0.25, y: -20 }}
                transition={PIECE_SPRING}
              >
                <rect
                  x="-11"
                  y="-8"
                  width="22"
                  height="16"
                  rx="4"
                  fill="url(#butterGrad)"
                  stroke="#ffffff"
                  strokeWidth="1.4"
                />
                <path d="M-6 7 Q0 14 7 7" fill="#fbbf24" opacity="0.85" />
              </motion.g>
            </g>
          )}
        </AnimatePresence>

        {/* Green Chilies */}
        <AnimatePresence>
          {(
            [
              { key: "chi-1", min: 1, x: 132, y: 120, rot: -28 },
              { key: "chi-2", min: 2, x: 88, y: 98, rot: 36 },
              { key: "chi-3", min: 2, x: 142, y: 142, rot: -10 }
            ] as const
          ).map((item, idx) =>
            lvl("chili") >= item.min ? (
              <g key={item.key} transform={`translate(${item.x}, ${item.y}) rotate(${item.rot})`}>
                <motion.g
                  filter="url(#ingShadow)"
                  initial={{ opacity: 0, scale: 0.25, y: -22 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.2, y: -18 }}
                  transition={{ ...PIECE_SPRING, delay: idx * 0.03 }}
                >
                  <path
                    d="M-9 2 Q0 -5 10 1 Q1 6 -9 2 Z"
                    fill="#16a34a"
                    stroke="#bbf7d0"
                    strokeWidth="1.1"
                  />
                </motion.g>
              </g>
            ) : null
          )}
        </AnimatePresence>

        {/* Fresh Coriander Leaves */}
        <AnimatePresence>
          {(
            [
              { key: "cor-1", min: 1, x: 92, y: 114, rot: -20 },
              { key: "cor-2", min: 1, x: 144, y: 78, rot: 28 },
              { key: "cor-3", min: 2, x: 126, y: 138, rot: 14 },
              { key: "cor-4", min: 2, x: 74, y: 136, rot: -38 },
              { key: "cor-5", min: 2, x: 118, y: 66, rot: 42 }
            ] as const
          ).map((item, idx) =>
            lvl("coriander") >= item.min ? (
              <g key={item.key} transform={`translate(${item.x}, ${item.y}) rotate(${item.rot})`}>
                <motion.g
                  filter="url(#ingShadow)"
                  initial={{ opacity: 0, scale: 0.2, y: -22 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.2, y: -16 }}
                  transition={{ ...PIECE_SPRING, delay: idx * 0.03 }}
                >
                  <path
                    d="M0 7 C-5 3, -7 -4, 0 -7 C7 -4, 5 3, 0 7 Z"
                    fill="#22c55e"
                    stroke="#dcfce7"
                    strokeWidth="1"
                  />
                  <path d="M0 6 L0 -5" stroke="#bbf7d0" strokeWidth="1" />
                </motion.g>
              </g>
            ) : null
          )}
        </AnimatePresence>
      </svg>

      {/* Live Action Floating Indicator on Plate */}
      <AnimatePresence mode="wait">
        {lastAction && (
          <motion.div
            key={lastAction.seq}
            className={`mob-plate-action-pill is-${lastAction.kind}`}
            initial={{ opacity: 0, y: 12, scale: 0.88 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.9 }}
            transition={{ duration: 0.26 }}
          >
            {lastAction.label}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
