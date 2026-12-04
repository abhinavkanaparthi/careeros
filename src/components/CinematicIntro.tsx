import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface CinematicIntroProps {
  onComplete: () => void;
}

interface BubbleSpec {
  id: number;
  size: number;
  // Starting position at screen perimeter (in vw / vh offsets)
  startX: number;
  startY: number;
  // Intermediate flight position (0.5s - 1.5s)
  midX: number;
  midY: number;
  // Convergence ring target around central logo (1.5s - 2.5s)
  ringX: number;
  ringY: number;
  startRotate: number;
  midRotate: number;
  endRotate: number;
  tint: 'cyan' | 'blue' | 'violet';
  delay: number;
  isInner: boolean;
}

export const CinematicIntro: React.FC<CinematicIntroProps> = ({ onComplete }) => {
  const prefersReducedMotion = useReducedMotion();
  const [phase, setPhase] = useState<'edges' | 'flight' | 'converge' | 'brand' | 'exit'>(
    prefersReducedMotion ? 'brand' : 'edges'
  );

  // 22 balanced glassmorphic bubbles emerging from edges, flying across screen, and converging around logo
  const bubbles = useMemo<BubbleSpec[]>(() => {
    const tints: BubbleSpec['tint'][] = ['cyan', 'blue', 'violet'];
    return Array.from({ length: 22 }, (_, i) => {
      const angle = (i / 22) * Math.PI * 2;
      const edgeSide = i % 4; // 0: left, 1: right, 2: top, 3: bottom
      
      // Spawn from off-screen or outer perimeter edges
      const startX =
        edgeSide === 0
          ? -52 + (i % 3) * 4
          : edgeSide === 1
            ? 52 - (i % 3) * 4
            : ((i * 17) % 80) - 40;
      const startY =
        edgeSide === 2
          ? -50 + (i % 3) * 3
          : edgeSide === 3
            ? 50 - (i % 3) * 3
            : ((i * 29) % 76) - 38;

      const isInner = i < 12;
      // Dual-orbit convergence halo around logo
      const ringRadius = isInner ? 108 + (i % 3) * 18 : 178 + (i % 4) * 22;
      const ringX = Math.round(Math.cos(angle) * ringRadius);
      const ringY = Math.round(Math.sin(angle) * ringRadius * 0.74);

      // Mid-flight positions: some drift toward center, some float gracefully around outer regions
      const driftTowardsCenter = i % 2 === 0;
      const midX = driftTowardsCenter
        ? Math.round(startX * 0.28 + Math.cos(angle + 0.5) * 16)
        : Math.round(startX * 0.72 + Math.sin(angle * 1.5) * 14);
      const midY = driftTowardsCenter
        ? Math.round(startY * 0.28 + Math.sin(angle + 0.5) * 14)
        : Math.round(startY * 0.72 + Math.cos(angle * 1.5) * 12);

      // Varied bubble sizes: large, medium, small
      const size = isInner
        ? 24 + (i % 4) * 9 // 24px - 51px
        : 14 + (i % 5) * 7; // 14px - 42px

      return {
        id: i,
        size,
        startX,
        startY,
        midX,
        midY,
        ringX,
        ringY,
        startRotate: (i % 2 === 0 ? 1 : -1) * (15 + (i % 6) * 5),
        midRotate: (i % 2 === 0 ? -1 : 1) * (25 + (i % 5) * 8),
        endRotate: (i % 2 === 0 ? 1 : -1) * 14,
        tint: tints[i % tints.length],
        delay: (i % 6) * 0.045,
        isInner,
      };
    });
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) {
      const reducedTimer = window.setTimeout(() => {
        onComplete();
      }, 500);
      return () => window.clearTimeout(reducedTimer);
    }

    // STRICT 3.0-SECOND CHOREOGRAPHY:
    // 0.0 – 0.5s: Small translucent bubbles appear from screen edges
    // 0.5 – 1.5s: Bubbles fly smoothly across screen, drift, rotate
    // 1.5 – 2.5s: Bubbles converge towards center around logo; logo scales up + glowing aura
    // 2.5 – 3.0s: Display "CareerPilot AI" and tagline; bubbles dissolve; smooth exit into app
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
      transition={{ duration: prefersReducedMotion ? 0.15 : 0.22, ease: 'easeInOut' }}
      className="fixed inset-0 z-50 overflow-hidden bg-[#070B14] text-white select-none flex flex-col items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label="CareerPilot AI startup animation"
      data-testid="careerpilot-intro"
    >
      {/* 0.0 - 0.5s: Clean, elegant background matching CareerPilot AI midnight theme */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 85% 65% at 50% 50%, rgba(14, 30, 74, 0.65) 0%, rgba(7, 11, 20, 0.95) 60%, #070B14 100%)',
        }}
      />

      {/* Atmospheric deep azure & violet aurora ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/4 w-[480px] h-[480px] rounded-full blur-[130px] opacity-40"
        style={{ background: 'radial-gradient(circle, rgba(56, 189, 248, 0.42), transparent 70%)' }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-28 right-1/4 w-[480px] h-[480px] rounded-full blur-[130px] opacity-35"
        style={{ background: 'radial-gradient(circle, rgba(139, 92, 246, 0.38), transparent 70%)' }}
      />

      {/* Top right accessible Skip control */}
      <div className="absolute top-5 right-6 z-40">
        <button
          type="button"
          onClick={onComplete}
          aria-label="Skip intro animation"
          className="px-3.5 py-1.5 rounded-lg border border-white/20 bg-white/10 hover:bg-white/15 backdrop-blur-md text-xs font-medium text-slate-200 hover:text-white transition-all shadow-sm focus-visible:outline-2 focus-visible:outline-cyan-400"
        >
          Skip
        </button>
      </div>

      {/* 0.0 - 2.5s: Flying Glassmorphic Bubbles */}
      {!prefersReducedMotion && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
          {bubbles.map((b) => {
            const isCyan = b.tint === 'cyan';
            const isViolet = b.tint === 'violet';

            const borderGlow = isCyan
              ? 'rgba(103, 232, 249, 0.45)'
              : isViolet
                ? 'rgba(196, 181, 253, 0.42)'
                : 'rgba(147, 197, 253, 0.42)';

            // Translucent glassmorphism with soft internal tint and specular gradient
            const innerFill = isCyan
              ? 'radial-gradient(circle at 30% 28%, rgba(255,255,255,0.7) 0%, rgba(34,211,238,0.24) 38%, rgba(14,165,233,0.1) 70%, rgba(7,11,20,0.06) 100%)'
              : isViolet
                ? 'radial-gradient(circle at 30% 28%, rgba(255,255,255,0.68) 0%, rgba(139,92,246,0.24) 40%, rgba(99,102,241,0.1) 70%, rgba(7,11,20,0.06) 100%)'
                : 'radial-gradient(circle at 30% 28%, rgba(255,255,255,0.7) 0%, rgba(59,130,246,0.24) 40%, rgba(37,99,235,0.1) 70%, rgba(7,11,20,0.06) 100%)';

            // Target positions across the 4 stages
            let target;
            if (phase === 'edges') {
              // 0.0 - 0.5s: Small translucent bubbles appear from screen edges
              target = {
                x: `${b.startX * 0.9}vw`,
                y: `${b.startY * 0.9}vh`,
                scale: 0.7,
                opacity: 0.75,
                rotate: b.startRotate,
              };
            } else if (phase === 'flight') {
              // 0.5 - 1.5s: Fly smoothly across screen with floating, drifting, slight rotation
              target = {
                x: `${b.midX}vw`,
                y: `${b.midY}vh`,
                scale: 1.05,
                opacity: 0.9,
                rotate: b.midRotate,
              };
            } else if (phase === 'converge') {
              // 1.5 - 2.5s: Gradually converge towards center into formation around logo
              target = {
                x: b.ringX,
                y: b.ringY,
                scale: b.isInner ? 1.0 : 0.88,
                opacity: 0.95,
                rotate: b.endRotate,
              };
            } else {
              // 2.5 - 3.0s: Bubbles gently fade away or dissolve softly
              target = {
                x: b.ringX * 1.14,
                y: b.ringY * 1.14,
                scale: 1.25,
                opacity: 0,
                rotate: b.endRotate * 1.5,
              };
            }

            return (
              <motion.div
                key={b.id}
                initial={{
                  x: `${b.startX * 1.12}vw`,
                  y: `${b.startY * 1.12}vh`,
                  scale: 0.35,
                  opacity: 0,
                  rotate: b.startRotate,
                }}
                animate={target}
                transition={{
                  duration:
                    phase === 'edges'
                      ? 0.48
                      : phase === 'flight'
                        ? 0.98
                        : phase === 'converge'
                          ? 0.96
                          : 0.48,
                  delay: phase === 'edges' ? b.delay : 0,
                  ease: [0.25, 1, 0.5, 1], // Smooth acceleration & deceleration
                }}
                style={{
                  width: `${b.size}px`,
                  height: `${b.size}px`,
                  background: innerFill,
                  border: `1px solid ${borderGlow}`,
                  boxShadow: `0 8px 28px rgba(2, 6, 23, 0.4), inset 0 2px 6px rgba(255, 255, 255, 0.45)`,
                  willChange: 'transform, opacity',
                }}
                className="absolute rounded-full backdrop-blur-md"
              >
                {/* Realistic glass specular highlight reflection */}
                <span
                  className="block rounded-full bg-white/75 blur-[0.4px]"
                  style={{
                    width: `${Math.max(4, Math.round(b.size * 0.28))}px`,
                    height: `${Math.max(2, Math.round(b.size * 0.14))}px`,
                    marginTop: `${Math.round(b.size * 0.18)}px`,
                    marginLeft: `${Math.round(b.size * 0.2)}px`,
                    transform: 'rotate(-30deg)',
                  }}
                />
              </motion.div>
            );
          })}
        </div>
      )}

      {/* 1.5 - 3.0s: Central Logo Formation & Brand Presentation */}
      <div className="relative z-20 flex flex-col items-center justify-center px-6 text-center">
        {/* Logo with smooth scale-up, fade-in, and glowing aura (1.5 - 2.5s) */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.62 }}
          animate={
            showLogo
              ? { opacity: 1, scale: 1 }
              : { opacity: 0, scale: 0.62 }
          }
          transition={{
            duration: prefersReducedMotion ? 0 : 0.75,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="relative flex items-center justify-center mb-5"
        >
          {/* Subtle glowing aura around the logo */}
          <div
            aria-hidden="true"
            className="absolute w-32 h-32 rounded-full blur-2xl opacity-80 animate-pulse"
            style={{
              background:
                'radial-gradient(circle, rgba(34, 211, 238, 0.5) 0%, rgba(59, 130, 246, 0.4) 45%, rgba(139, 92, 246, 0.25) 75%, transparent 100%)',
            }}
          />

          {/* Premium CareerPilot AI glassmorphic emblem */}
          <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl p-[1.5px] bg-gradient-to-br from-cyan-300 via-blue-500 to-violet-500 shadow-[0_0_42px_rgba(37,99,235,0.5)]">
            <div className="w-full h-full rounded-[14.5px] bg-[#07112b]/95 backdrop-blur-xl flex items-center justify-center">
              <svg
                viewBox="0 0 48 48"
                className="w-11 h-11 sm:w-13 sm:h-13"
                fill="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="cp-emblem-grad" x1="6" y1="6" x2="42" y2="42" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#67E8F9" />
                    <stop offset="50%" stopColor="#3B82F6" />
                    <stop offset="100%" stopColor="#A78BFA" />
                  </linearGradient>
                  <linearGradient id="cp-compass-core" x1="14" y1="14" x2="34" y2="34" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#FFFFFF" />
                    <stop offset="100%" stopColor="#67E8F9" />
                  </linearGradient>
                </defs>
                {/* Orbital pilot guide circle */}
                <circle cx="24" cy="24" r="18" stroke="url(#cp-emblem-grad)" strokeWidth="1.8" strokeOpacity="0.75" />
                {/* Precision pilot compass star */}
                <path
                  d="M24 8L27.8 20.2L40 24L27.8 27.8L24 40L20.2 27.8L8 24L20.2 20.2L24 8Z"
                  fill="url(#cp-emblem-grad)"
                />
                {/* Central shining spark */}
                <circle cx="24" cy="24" r="3.2" fill="url(#cp-compass-core)" />
              </svg>
            </div>
          </div>
        </motion.div>

        {/* 2.5 – 3.0 SECONDS: Display the name clearly: CareerPilot AI */}
        <motion.div
          initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
          animate={
            showBrandText
              ? { opacity: 1, y: 0 }
              : { opacity: 0, y: 12 }
          }
          transition={{
            duration: prefersReducedMotion ? 0 : 0.6,
            ease: [0.22, 1, 0.36, 1],
          }}
        >
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight bg-gradient-to-r from-white via-cyan-100 to-blue-200 bg-clip-text text-transparent pb-1">
            CareerPilot AI
          </h1>
        </motion.div>

        {/* 2.5 – 3.0 SECONDS: Tagline: 'Your Future. Your Skills. Your Journey.' */}
        <motion.p
          initial={prefersReducedMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          animate={
            showTagline
              ? { opacity: 1, y: 0 }
              : { opacity: 0, y: 10 }
          }
          transition={{
            duration: prefersReducedMotion ? 0 : 0.45,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="mt-2.5 text-sm sm:text-lg font-medium tracking-wide text-cyan-200/90 min-h-[28px]"
        >
          Your Future. Your Skills. Your Journey.
        </motion.p>
      </div>
    </motion.div>
  );
};
