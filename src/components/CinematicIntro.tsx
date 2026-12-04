import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface CinematicIntroProps {
  onComplete: () => void;
}

interface EmberSpec {
  id: number;
  size: number;
  startX: number; // percentage width
  startY: number; // percentage height
  driftX: number;
  duration: number;
  delay: number;
  color: 'orange' | 'gold' | 'red' | 'amber';
}

export const CinematicIntro: React.FC<CinematicIntroProps> = ({ onComplete }) => {
  const prefersReducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<'edges' | 'flight' | 'converge' | 'brand' | 'exit'>(
    prefersReducedMotion ? 'brand' : 'edges'
  );

  // 35 fiery embers and sparks rising from bottom to top with warm glow
  const embers = useMemo<EmberSpec[]>(() => {
    const colors: EmberSpec['color'][] = ['orange', 'gold', 'red', 'amber'];
    return Array.from({ length: 35 }, (_, i) => ({
      id: i,
      size: 4 + (i % 6) * 3, // 4px to 19px
      startX: (i * 3.1) % 100, // distributed across width
      startY: 105 + (i * 7) % 20, // start below bottom
      driftX: ((i % 5) - 2) * 12,
      duration: 1.2 + (i % 4) * 0.4,
      delay: (i % 8) * 0.05,
      color: colors[i % colors.length],
    }));
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) {
      const reducedTimer = window.setTimeout(() => {
        onComplete();
      }, 500);
      return () => window.clearTimeout(reducedTimer);
    }

    // EXACT 3.0-SECOND CINEMATIC FIRE TIMELINE:
    // 0.0 – 0.5s: Full-screen dark black background, fire illuminating background, glowing particles
    // 0.5 – 1.5s: Animated flames visible, logo appears in center, smooth zoom-in, golden/orange glow builds
    // 1.5 – 2.5s: Logo reaches final size, fire animation impressive, sparks & glowing particles, cinematic light flash
    // 2.5 – 3.0s: Logo clearly visible, fire effects smoothly fade, transition into app
    const tFlight = window.setTimeout(() => setPhase('flight'), 500);
    const tConverge = window.setTimeout(() => setPhase('converge'), 1500);
    const tBrand = window.setTimeout(() => setPhase('brand'), 2500);
    const tExit = window.setTimeout(() => setPhase('exit'), 2820);
    const tDone = window.setTimeout(() => onComplete(), 3000);

    return () => {
      window.clearTimeout(tFlight);
      window.clearTimeout(tConverge);
      window.clearTimeout(tBrand);
      window.clearTimeout(tExit);
      window.clearTimeout(tDone);
    };
  }, [onComplete, prefersReducedMotion]);

  const showLogo = phase === 'converge' || phase === 'brand' || phase === 'exit';
  const showBrandText = phase === 'converge' || phase === 'brand' || phase === 'exit';
  const showTagline = phase === 'brand' || phase === 'exit';
  const isExiting = phase === 'exit';

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: isExiting ? 0 : 1 }}
      transition={{ duration: prefersReducedMotion ? 0.15 : 0.25, ease: 'easeInOut' }}
      className="fixed inset-0 z-50 overflow-hidden bg-black text-white select-none flex flex-col items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label="CareerPilot AI startup animation"
      data-testid="careerpilot-intro"
    >
      {/* 0.0 - 0.5s: Pure black background with realistic blazing fire illumination gradients */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-black"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-70"
        style={{
          background:
            'radial-gradient(ellipse 90% 70% at 50% 85%, rgba(255, 69, 0, 0.4) 0%, rgba(255, 140, 0, 0.22) 45%, rgba(0, 0, 0, 0.95) 80%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-50 animate-pulse"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, rgba(255, 215, 0, 0.25) 0%, rgba(255, 69, 0, 0.15) 50%, transparent 80%)',
        }}
      />

      {/* Skip button */}
      <div className="absolute top-5 right-6 z-40">
        <button
          type="button"
          onClick={onComplete}
          aria-label="Skip intro animation"
          className="px-3.5 py-1.5 rounded-lg border border-white/25 bg-white/10 hover:bg-white/20 backdrop-blur-md text-xs font-medium text-slate-200 hover:text-white transition-all shadow-sm focus-visible:outline-2 focus-visible:outline-orange-400"
        >
          Skip
        </button>
      </div>

      {/* 0.0 - 2.5s: Rising Fire Embers & Sparks */}
      {!prefersReducedMotion && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {embers.map((e) => {
            const emberColor =
              e.color === 'orange'
                ? 'rgba(255, 140, 0, 0.9)'
                : e.color === 'gold'
                  ? 'rgba(255, 215, 0, 0.95)'
                  : e.color === 'red'
                    ? 'rgba(255, 69, 0, 0.9)'
                    : 'rgba(255, 165, 0, 0.9)';

            const glowColor =
              e.color === 'gold' ? 'rgba(255, 215, 0, 0.8)' : 'rgba(255, 69, 0, 0.7)';

            return (
              <motion.div
                key={e.id}
                initial={{
                  x: `${e.startX}vw`,
                  y: `${e.startY}vh`,
                  scale: 0.3,
                  opacity: 0,
                }}
                animate={{
                  y: `-${20 + (e.id % 40)}vh`,
                  x: `${e.startX + e.driftX}vw`,
                  scale: [0.4, 1.2, 0.6],
                  opacity: [0, 0.95, 0],
                }}
                transition={{
                  duration: e.duration,
                  repeat: Infinity,
                  delay: e.delay,
                  ease: 'easeOut',
                }}
                style={{
                  width: `${e.size}px`,
                  height: `${e.size}px`,
                  backgroundColor: emberColor,
                  boxShadow: `0 0 ${e.size * 2.5}px ${glowColor}`,
                }}
                className="absolute rounded-full blur-[0.6px]"
              />
            );
          })}
        </div>
      )}

      {/* Cinematic Flash Effect (1.5 - 2.5s) */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0 }}
        animate={phase === 'converge' ? { opacity: [0, 0.35, 0] } : { opacity: 0 }}
        transition={{ duration: 0.8, ease: 'easeInOut' }}
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-orange-500/30 via-amber-400/20 to-transparent z-10"
      />

      {/* Central Logo Formation & Fiery Aura */}
      <div className="relative z-20 flex flex-col items-center justify-center px-6 text-center">
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.4 }}
          animate={
            showLogo
              ? { opacity: 1, scale: 1 }
              : { opacity: 0, scale: 0.4 }
          }
          transition={{
            duration: prefersReducedMotion ? 0 : 0.85,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="relative flex items-center justify-center mb-6"
        >
          {/* Intense fiery golden and orange glow around the logo */}
          <div
            aria-hidden="true"
            className="absolute w-40 h-40 rounded-full blur-3xl opacity-90 animate-pulse"
            style={{
              background:
                'radial-gradient(circle, rgba(255, 140, 0, 0.8) 0%, rgba(255, 69, 0, 0.6) 45%, rgba(255, 215, 0, 0.35) 75%, transparent 100%)',
            }}
          />

          {/* CareerPilot AI Emblem */}
          <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl p-[2px] bg-gradient-to-br from-yellow-300 via-orange-500 to-red-600 shadow-[0_0_60px_rgba(255,69,0,0.7)]">
            <div className="w-full h-full rounded-[14px] bg-black/95 backdrop-blur-xl flex items-center justify-center">
              <svg
                viewBox="0 0 48 48"
                className="w-13 h-13 sm:w-15 sm:h-15"
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="fire-emblem-grad" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FDE047" />
                    <stop offset="50%" stopColor="#F97316" />
                    <stop offset="100%" stopColor="#EF4444" />
                  </linearGradient>
                  <linearGradient id="fire-compass-core" x1="14" y1="14" x2="34" y2="34" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="100%" stopColor="#FEF08A" />
                  </linearGradient>
                </defs>
                <circle cx="24" cy="24" r="18" stroke="url(#fire-emblem-grad)" strokeWidth="2" strokeOpacity="0.85" />
                <path
                  d="M24 8L27.8 20.2L40 24L27.8 27.8L24 40L20.2 27.8L8 24L20.2 20.2L24 8Z"
                  fill="url(#fire-emblem-grad)"
                />
                <circle cx="24" cy="24" r="3.5" fill="url(#fire-compass-core)" />
              </svg>
            </div>
          </div>
        </motion.div>

        {/* Brand Name */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 15 }}
          animate={
            showBrandText
              ? { opacity: 1, y: 0 }
              : { opacity: 0, y: 15 }
          }
          transition={{
            duration: prefersReducedMotion ? 0 : 0.65,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-yellow-200 via-orange-400 to-red-500 bg-clip-text text-transparent pb-1 drop-shadow-[0_4px_24px_rgba(255,69,0,0.5)]">
            CareerPilot AI
          </h1>
        </motion.div>

        {/* Tagline */}
        <motion.p
          initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          animate={
            showTagline
              ? { opacity: 1, y: 0 }
              : { opacity: 0, y: 12 }
          }
          transition={{
            duration: prefersReducedMotion ? 0 : 0.5,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="mt-3 text-sm sm:text-lg font-medium tracking-wide text-orange-200/90 min-h-[28px]"
        >
          Your Future. Your Skills. Your Journey.
        </motion.p>
      </div>
    </motion.div>
  );
};
