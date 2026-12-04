import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface CinematicIntroProps {
  onComplete: () => void;
}

interface BubbleSpec {
  id: number;
  size: number;
  startX: number; // vw offset from center
  startY: number; // vh offset from center
  midX: number;
  midY: number;
  ringX: number; // px offset around logo formation
  ringY: number;
  startRotate: number;
  endRotate: number;
  tint: 'blue' | 'cyan' | 'violet';
  delay: number;
  isInner: boolean;
}

export const CinematicIntro: React.FC<CinematicIntroProps> = ({ onComplete }) => {
  const prefersReducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<'edges' | 'flight' | 'converge' | 'brand' | 'exit'>(
    prefersReducedMotion ? 'brand' : 'edges'
  );

  // 16 balanced glassmorphic bubbles arriving from all 4 screen edges & converging around logo
  const bubbles = useMemo<BubbleSpec[]>(() => {
    const tints: BubbleSpec['tint'][] = ['cyan', 'blue', 'violet'];
    return Array.from({ length: 16 }, (_, i) => {
      const angle = (i / 16) * Math.PI * 2;
      const edgeSide = i % 4;
      const startX =
        edgeSide === 0 ? -48 + (i % 3) * 8 : edgeSide === 1 ? 48 - (i % 3) * 8 : ((i * 23) % 76) - 38;
      const startY =
        edgeSide === 2 ? -46 : edgeSide === 3 ? 46 : ((i * 31) % 72) - 36;

      const isInner = i < 10;
      const ringRadius = isInner ? 115 + (i % 3) * 26 : 195 + (i % 3) * 28;
      const ringX = Math.round(Math.cos(angle) * ringRadius);
      const ringY = Math.round(Math.sin(angle) * ringRadius * 0.78);

      return {
        id: i,
        size: isInner ? 26 + (i % 4) * 12 : 18 + (i % 3) * 10,
        startX,
        startY,
        midX: Math.round(startX * 0.35 + Math.cos(angle + 0.6) * 14),
        midY: Math.round(startY * 0.35 + Math.sin(angle + 0.6) * 12),
        ringX,
        ringY,
        startRotate: (i % 2 === 0 ? 1 : -1) * (18 + i * 3),
        endRotate: (i % 2 === 0 ? -1 : 1) * 12,
        tint: tints[i % tints.length],
        delay: (i % 5) * 0.055,
        isInner,
      };
    });
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) {
      const reducedTimer = window.setTimeout(() => {
        onComplete();
      }, 650);
      return () => window.clearTimeout(reducedTimer);
    }

    // Strict 3.0-second choreography:
    // 0.0-0.5s: edges | 0.5-1.5s: flight | 1.5-2.5s: converge + logo | 2.5-3.0s: brand + tagline + smooth handoff
    const tFlight = window.setTimeout(() => setPhase('flight'), 420);
    const tConverge = window.setTimeout(() => setPhase('converge'), 1450);
    const tBrand = window.setTimeout(() => setPhase('brand'), 2250);
    const tExit = window.setTimeout(() => setPhase('exit'), 2720);
    const tDone = window.setTimeout(() => onComplete(), 3020);

    return () => {
      window.clearTimeout(tFlight);
      window.clearTimeout(tConverge);
      window.clearTimeout(tBrand);
      window.clearTimeout(tExit);
      window.clearTimeout(tDone);
    };
  }, [onComplete, prefersReducedMotion]);

  const showBrand = phase === 'converge' || phase === 'brand' || phase === 'exit';
  const showTagline = phase === 'brand' || phase === 'exit';
  const isExiting = phase === 'exit';

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: isExiting ? 0 : 1 }}
      transition={{ duration: prefersReducedMotion ? 0.18 : 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 overflow-hidden bg-[#020510] text-white select-none flex flex-col items-center justify-center"
      aria-label="CareerNova AI startup animation"
    >
      {/* Clean ambient CareerNova AI midnight-navy gradient backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 78% 60% at 50% 48%, rgba(22, 48, 108, 0.52) 0%, rgba(7, 13, 33, 0.92) 55%, #020510 100%)',
        }}
      />

      {/* Subtle violet & electric-blue ambient haze */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 left-1/4 w-[420px] h-[420px] rounded-full blur-[110px] opacity-35"
        style={{ background: 'radial-gradient(circle, rgba(56, 189, 248, 0.38), transparent 70%)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 right-1/4 w-[420px] h-[420px] rounded-full blur-[115px] opacity-30"
        style={{ background: 'radial-gradient(circle, rgba(139, 92, 246, 0.38), transparent 70%)' }}
      />

      {/* Top right unobtrusive Skip button for accessibility */}
      <div className="absolute top-5 right-6 z-30">
        <button
          type="button"
          onClick={onComplete}
          className="px-3.5 py-1.5 rounded-lg border border-white/15 bg-white/5 backdrop-blur-md text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 transition-colors focus-visible:outline-2 focus-visible:outline-cyan-400"
        >
          Skip
        </button>
      </div>

      {/* Stage 1-4 Flying Glassmorphic Bubbles */}
      {!prefersReducedMotion && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {bubbles.map((b) => {
            const borderGlow =
              b.tint === 'cyan'
                ? 'rgba(103, 232, 249, 0.48)'
                : b.tint === 'violet'
                  ? 'rgba(196, 181, 253, 0.45)'
                  : 'rgba(147, 197, 253, 0.46)';
            const innerFill =
              b.tint === 'cyan'
                ? 'radial-gradient(circle at 30% 28%, rgba(255,255,255,0.48) 0%, rgba(34,211,238,0.22) 38%, rgba(15,23,42,0.08) 100%)'
                : b.tint === 'violet'
                  ? 'radial-gradient(circle at 30% 28%, rgba(255,255,255,0.46) 0%, rgba(139,92,246,0.24) 40%, rgba(15,23,42,0.08) 100%)'
                  : 'radial-gradient(circle at 30% 28%, rgba(255,255,255,0.48) 0%, rgba(59,130,246,0.24) 40%, rgba(15,23,42,0.08) 100%)';

            const target =
              phase === 'edges'
                ? { x: `${b.startX}vw`, y: `${b.startY}vh`, scale: 0.72, opacity: 0.65, rotate: b.startRotate }
                : phase === 'flight'
                  ? { x: `${b.midX}vw`, y: `${b.midY}vh`, scale: 1.04, opacity: 0.88, rotate: b.startRotate * 0.35 }
                  : phase === 'converge'
                    ? { x: b.ringX, y: b.ringY, scale: b.isInner ? 0.96 : 0.85, opacity: 0.92, rotate: b.endRotate }
                    : {
                        x: b.ringX * 1.12,
                        y: b.ringY * 1.12,
                        scale: 0.68,
                        opacity: 0,
                        rotate: b.endRotate * 1.4,
                      };

            return (
              <motion.div
                key={b.id}
                initial={{
                  x: `${b.startX * 1.15}vw`,
                  y: `${b.startY * 1.15}vh`,
                  scale: 0.4,
                  opacity: 0,
                  rotate: b.startRotate,
                }}
                animate={target}
                transition={{
                  duration: phase === 'edges' ? 0.45 : phase === 'flight' ? 0.95 : phase === 'converge' ? 0.85 : 0.55,
                  delay: phase === 'edges' ? b.delay : b.delay * 0.4,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{
                  width: `${b.size}px`,
                  height: `${b.size}px`,
                  background: innerFill,
                  border: `1px solid ${borderGlow}`,
                  boxShadow: `0 8px 28px rgba(15, 23, 42, 0.45), inset 0 1px 6px rgba(255, 255, 255, 0.45)`,
                  willChange: 'transform, opacity',
                }}
                className="absolute rounded-full backdrop-blur-md"
              >
                {/* Realistic glass specular reflection highlight */}
                <span
                  className="block rounded-full bg-white/55 blur-[0.5px]"
                  style={{
                    width: `${Math.max(5, Math.round(b.size * 0.28))}px`,
                    height: `${Math.max(3, Math.round(b.size * 0.14))}px`,
                    marginTop: `${Math.round(b.size * 0.18)}px`,
                    marginLeft: `${Math.round(b.size * 0.22)}px`,
                    transform: 'rotate(-28deg)',
                  }}
                />
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Center Formation: Glowing CareerNova AI Emblem + Name + Tagline */}
      <div className="relative z-20 flex flex-col items-center justify-center px-6 text-center">
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.68 }}
          animate={
            showBrand
              ? { opacity: 1, scale: 1 }
              : { opacity: 0, scale: 0.68 }
          }
          transition={{ duration: prefersReducedMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex items-center justify-center mb-5"
        >
          {/* Subtle logo glow */}
          <div
            aria-hidden="true"
            className="absolute w-28 h-28 rounded-full blur-2xl opacity-75"
            style={{
              background:
                'radial-gradient(circle, rgba(34, 211, 238, 0.42) 0%, rgba(59, 130, 246, 0.35) 48%, rgba(139, 92, 246, 0.25) 75%, transparent 100%)',
            }}
          />

          {/* Glassmorphic CareerNova AI emblem */}
          <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-2xl p-[1.5px] bg-gradient-to-br from-cyan-300/80 via-blue-500/80 to-violet-500/80 shadow-[0_0_38px_rgba(37,99,235,0.45)]">
            <div className="w-full h-full rounded-[14.5px] bg-[#071026]/90 backdrop-blur-xl flex items-center justify-center">
              <svg
                viewBox="0 0 40 40"
                className="w-9 h-9 sm:w-11 sm:h-11"
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="cn-emblem-grad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#67E8F9" />
                    <stop offset="50%" stopColor="#3B82F6" />
                    <stop offset="100%" stopColor="#A78BFA" />
                  </linearGradient>
                </defs>
                <circle cx="20" cy="20" r="15" stroke="url(#cn-emblem-grad)" strokeWidth="1.6" strokeOpacity="0.65" />
                <path
                  d="M20 7L23.5 16.5L33 20L23.5 23.5L20 33L16.5 23.5L7 20L16.5 16.5L20 7Z"
                  fill="url(#cn-emblem-grad)"
                />
              </svg>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          animate={
            showBrand
              ? { opacity: 1, y: 0 }
              : { opacity: 0, y: 10 }
          }
          transition={{ duration: prefersReducedMotion ? 0 : 0.55, ease: [0.22, 1, 0.36, 1] }}
        >
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-white via-cyan-200 to-violet-300 bg-clip-text text-transparent pb-1">
            CareerNova AI
          </h1>
        </motion.div>

        <motion.p
          initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
          animate={
            showTagline
              ? { opacity: 1, y: 0 }
              : { opacity: 0, y: 8 }
          }
          transition={{ duration: prefersReducedMotion ? 0 : 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="mt-2.5 text-sm sm:text-lg font-medium tracking-tight text-cyan-100/90 min-h-[28px]"
        >
          Your Future. Your Skills. Your Journey.
        </motion.p>
      </div>
    </motion.div>
  );
};
