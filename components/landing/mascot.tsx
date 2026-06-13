"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";

export function Mascot({ className }: { className?: string }) {
  const reduced = useReducedMotion();

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const headX = useSpring(useTransform(mouseX, [-500, 500], [-9, 9]), { stiffness: 155, damping: 22 });
  const headY = useSpring(useTransform(mouseY, [-400, 400], [-6, 6]), { stiffness: 155, damping: 22 });

  function onMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - r.left - r.width / 2);
    mouseY.set(e.clientY - r.top - r.height / 2);
  }
  function onMouseLeave() {
    mouseX.set(0);
    mouseY.set(0);
  }

  return (
    <div className={className} onMouseMove={onMouseMove} onMouseLeave={onMouseLeave}>
      <motion.svg
        viewBox="0 0 200 280"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        className="h-full w-full drop-shadow-[0_24px_48px_rgba(30,56,38,0.16)]"
        {...(!reduced && {
          animate: { y: [0, -11, 0] },
          transition: { duration: 4, repeat: Infinity, ease: "easeInOut" },
        })}
      >
        {/* ─── Ground shadow ──────────────────────────────────── */}
        <motion.ellipse
          cx="100" cy="276" rx="52" ry="7"
          fill="#b8a8a0" opacity="0.26"
          {...(!reduced && {
            animate: { scaleX: [1, 0.80, 1], opacity: [0.26, 0.14, 0.26] },
            transition: { duration: 4, repeat: Infinity, ease: "easeInOut" },
          })}
        />

        {/* ─── Body ───────────────────────────────────────────── */}
        <path
          d="M 52 162 C 34 164 24 180 24 208 L 24 256 C 24 266 34 272 50 272 L 150 272 C 166 272 176 266 176 256 L 176 208 C 176 180 166 164 148 162 Z"
          fill="#234032"
        />
        {/* Apron */}
        <rect x="62" y="172" width="76" height="88" rx="15" fill="rgba(255,255,255,0.10)" />
        <rect x="76" y="196" width="48" height="32" rx="8"  fill="rgba(255,255,255,0.08)" />
        {/* Button dots */}
        <circle cx="88" cy="184" r="2.5" fill="rgba(255,255,255,0.18)" />
        <circle cx="100" cy="184" r="2.5" fill="rgba(255,255,255,0.18)" />
        <circle cx="112" cy="184" r="2.5" fill="rgba(255,255,255,0.18)" />

        {/* ─── Left arm (holds phone) ──────────────────────────── */}
        <path d="M 50 172 C 28 178 12 202 14 228" stroke="#234032" strokeWidth="18" strokeLinecap="round" />
        <circle cx="14" cy="228" r="10" fill="#234032" />

        {/* ─── Right arm (waves) ──────────────────────────────── */}
        <motion.g
          style={{ transformOrigin: "150px 172px" }}
          {...(!reduced && {
            animate: { rotate: [0, -24, -8, -24, 0] },
            transition: { duration: 2.8, repeat: Infinity, ease: "easeInOut", delay: 0.8 },
          })}
        >
          <path d="M 150 172 C 170 176 184 196 182 218" stroke="#234032" strokeWidth="18" strokeLinecap="round" />
          <circle cx="182" cy="218" r="10" fill="#234032" />
          {/* Fingers */}
          <path d="M 178 208 L 175 200" stroke="#234032" strokeWidth="7" strokeLinecap="round" />
          <path d="M 184 206 L 184 198" stroke="#234032" strokeWidth="7" strokeLinecap="round" />
          <path d="M 190 208 L 192 200" stroke="#234032" strokeWidth="7" strokeLinecap="round" />
        </motion.g>

        {/* ─── Phone ──────────────────────────────────────────── */}
        <rect x="3"  y="214" width="24" height="40" rx="6" fill="#1a2e22" />
        <rect x="6"  y="220" width="18" height="28" rx="4" fill="#3d6e54" />
        {/* Product cards on screen */}
        <rect x="7"  y="222" width="7"  height="6"   rx="2"   fill="#c4788f" />
        <rect x="16" y="222" width="6"  height="6"   rx="2"   fill="#c4788f" opacity="0.65" />
        <rect x="7"  y="230" width="15" height="2.5" rx="1.2" fill="rgba(255,255,255,0.40)" />
        <rect x="7"  y="234" width="11" height="2.5" rx="1.2" fill="rgba(255,255,255,0.28)" />
        <rect x="10" y="244" width="11" height="2.5" rx="1.2" fill="rgba(255,255,255,0.20)" />
        {/* Screen glow pulse */}
        {!reduced && (
          <motion.rect
            x="6" y="220" width="18" height="28" rx="4"
            fill="none" stroke="#7dba94" strokeWidth="1.5"
            animate={{ opacity: [0.15, 0.9, 0.15] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          />
        )}

        {/* ─── Neck ───────────────────────────────────────────── */}
        <rect x="88" y="150" width="24" height="16" rx="7" fill="#fcd9c0" />

        {/* ─── Head (mouse-parallax group) ─────────────────────── */}
        <motion.g style={{ x: headX, y: headY }}>
          <circle cx="100" cy="90" r="60" fill="#fcd9c0" />

          {/* Hair dome */}
          <path d="M 43 84 C 40 22 160 22 157 84 C 157 46 100 28 43 84 Z" fill="#3d2412" />
          <ellipse cx="43"  cy="95" rx="9" ry="17" fill="#3d2412" />
          <ellipse cx="157" cy="95" rx="9" ry="17" fill="#3d2412" />

          {/* Eyes (blinking) */}
          {!reduced ? (
            <>
              <motion.ellipse cx="82"  cy="88" rx="9" ry="10" fill="#2a1a0a"
                animate={{ ry: [10, 10, 10, 1.2, 10] }}
                transition={{ duration: 4.4, repeat: Infinity, times: [0, 0.43, 0.49, 0.52, 1] }}
              />
              <motion.ellipse cx="118" cy="88" rx="9" ry="10" fill="#2a1a0a"
                animate={{ ry: [10, 10, 10, 1.2, 10] }}
                transition={{ duration: 4.4, repeat: Infinity, times: [0, 0.43, 0.49, 0.52, 1] }}
              />
            </>
          ) : (
            <>
              <ellipse cx="82"  cy="88" rx="9" ry="10" fill="#2a1a0a" />
              <ellipse cx="118" cy="88" rx="9" ry="10" fill="#2a1a0a" />
            </>
          )}

          {/* Highlights */}
          <circle cx="85"  cy="84" r="3"   fill="white" />
          <circle cx="121" cy="84" r="3"   fill="white" />
          <circle cx="87"  cy="87" r="1.5" fill="rgba(255,255,255,0.55)" />
          <circle cx="123" cy="87" r="1.5" fill="rgba(255,255,255,0.55)" />

          {/* Eyebrows */}
          <path d="M 70 74 Q 82 69 93 74"  stroke="#3d2412" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M 107 74 Q 118 69 130 74" stroke="#3d2412" strokeWidth="2.5" strokeLinecap="round" fill="none" />

          {/* Blush */}
          <ellipse cx="63"  cy="103" rx="12" ry="8" fill="#f0908a" opacity="0.45" />
          <ellipse cx="137" cy="103" rx="12" ry="8" fill="#f0908a" opacity="0.45" />

          {/* Smile */}
          <path d="M 78 112 Q 100 128 122 112" stroke="#2a1a0a" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </motion.g>

        {/* ─── Sparkles ───────────────────────────────────────── */}
        {!reduced && (
          <>
            <motion.path
              d="M 179 50 L 182 42 L 185 50 L 193 53 L 185 56 L 182 64 L 179 56 L 171 53 Z"
              fill="#c4788f" opacity="0.8"
              style={{ transformOrigin: "182px 53px" }}
              animate={{ rotate: [0, 20, -20, 0], scale: [1, 1.22, 0.85, 1], opacity: [0.8, 1, 0.45, 0.8] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
            />
            <motion.circle cx="16" cy="66" r="5" fill="#7dba94" opacity="0.7"
              animate={{ scale: [1, 1.55, 0.78, 1], opacity: [0.7, 1, 0.35, 0.7] }}
              transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
            />
            <motion.path
              d="M 184 124 L 186 118 L 188 124 L 194 126 L 188 128 L 186 134 L 184 128 L 178 126 Z"
              fill="#f0c860" opacity="0.72"
              style={{ transformOrigin: "186px 126px" }}
              animate={{ rotate: [0, -16, 16, 0], scale: [1, 1.15, 0.9, 1] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut", delay: 1.3 }}
            />
            <motion.circle cx="14" cy="150" r="3.5" fill="#c4788f" opacity="0.5"
              animate={{ scale: [1, 1.65, 0.7, 1], opacity: [0.5, 0.85, 0.25, 0.5] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: "easeInOut", delay: 1.9 }}
            />
          </>
        )}
      </motion.svg>
    </div>
  );
}
