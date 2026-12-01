import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';

export function ScrollInkPath() {
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-y-0 start-4 z-0 hidden w-8 xl:block"
    >
      <svg
        viewBox="0 0 32 1000"
        preserveAspectRatio="none"
        className="h-full w-full overflow-visible"
      >
        {/* Subtle guide track */}
        <path
          d="M 16 0 C 24 140, 8 280, 16 420 C 24 560, 6 700, 16 840 C 22 920, 12 965, 16 1000"
          fill="none"
          stroke="var(--border-ink)"
          strokeOpacity="0.12"
          strokeWidth="1.5"
          strokeDasharray="4 6"
          vectorEffect="non-scaling-stroke"
        />
        {/* Live scroll-drawn ink line */}
        <motion.path
          d="M 16 0 C 24 140, 8 280, 16 420 C 24 560, 6 700, 16 840 C 22 920, 12 965, 16 1000"
          fill="none"
          stroke="var(--accent-marker)"
          strokeOpacity="0.65"
          strokeWidth="2.2"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          pathLength={prefersReducedMotion ? 1 : undefined}
          style={
            prefersReducedMotion ? undefined : { pathLength: smoothProgress }
          }
        />
      </svg>
    </div>
  );
}
