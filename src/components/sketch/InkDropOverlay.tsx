import { useMemo } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { THEMES_CONFIG } from '../../config/themes.config';
import { useTheme } from '../../context/ThemeContext';
import { createSeededRng } from '../../utils/sketchPath';

function buildSplatterBurst(seed: string) {
  const rand = createSeededRng(seed);
  const numPts = 16;
  const pts: Array<{ x: number; y: number }> = [];

  for (let i = 0; i < numPts; i += 1) {
    const angle = (i / numPts) * Math.PI * 2;
    const r = 18 * (0.65 + rand() * 0.72);
    pts.push({
      x: Math.round(Math.cos(angle) * r * 10) / 10,
      y: Math.round(Math.sin(angle) * r * 10) / 10,
    });
  }

  let blotPath = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < numPts; i += 1) {
    const p1 = pts[i];
    const p2 = pts[(i + 1) % numPts];
    const midX = (p1.x + p2.x) / 2;
    const midY = (p1.y + p2.y) / 2;
    blotPath += ` Q ${p1.x} ${p1.y} ${midX} ${midY}`;
  }
  blotPath += ' Z';

  const droplets = Array.from({ length: 10 }, (_, idx) => {
    const angle = (idx / 10) * Math.PI * 2 + (rand() - 0.5) * 0.35;
    const dist = 28 + rand() * 34;
    return {
      dx: Math.round(Math.cos(angle) * dist * 10) / 10,
      dy: Math.round(Math.sin(angle) * dist * 10) / 10,
      r: Math.round((2 + rand() * 2.8) * 10) / 10,
    };
  });

  return { blotPath, droplets };
}

export function InkDropOverlay() {
  const { inkDropState } = useTheme();
  const prefersReducedMotion = useReducedMotion();

  const burst = useMemo(() => {
    if (!inkDropState) return null;
    return buildSplatterBurst(`theme-burst-${inkDropState.id}`);
  }, [inkDropState]);

  if (!inkDropState || !burst || prefersReducedMotion) {
    return null;
  }

  const targetTheme = THEMES_CONFIG[inkDropState.targetTheme];
  const inkColor = targetTheme.cssVars['--bg-paper'];
  const rimColor = targetTheme.cssVars['--accent-marker'];

  if (inkDropState.phase === 'drop') {
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      >
        {/* Falling ink droplet */}
        <motion.svg
          key={`drop-${inkDropState.id}`}
          width="36"
          height="46"
          viewBox="0 0 36 46"
          className="fixed left-0 top-0"
          style={{
            x: inkDropState.x - 18,
          }}
          initial={{ y: Math.max(0, inkDropState.y - 44), scale: 0.72 }}
          animate={{ y: inkDropState.y - 22, scale: 1.05 }}
          transition={{ duration: 0.14, ease: [0.55, 0, 1, 0.45] }}
        >
          <path
            d="M18 3 C18 3 31 20 31 29 C31 36.2 25.2 42 18 42 C10.8 42 5 36.2 5 29 C5 20 18 3 18 3 Z"
            fill={inkColor}
            stroke={rimColor}
            strokeWidth="2.2"
          />
        </motion.svg>

        {/* Impact splatter burst matching initial clip-path radius */}
        <svg
          width="160"
          height="160"
          viewBox="-80 -80 160 160"
          className="fixed left-0 top-0 -translate-x-1/2 -translate-y-1/2 overflow-visible"
          style={{
            left: inkDropState.x,
            top: inkDropState.y,
          }}
        >
          <motion.path
            d={burst.blotPath}
            fill={inkColor}
            stroke={rimColor}
            strokeWidth="2"
            initial={{ scale: 0.1 }}
            animate={{ scale: 1.35 }}
            transition={{ delay: 0.11, duration: 0.13, ease: [0.16, 1, 0.3, 1] }}
          />
          {burst.droplets.map((drop, idx) => (
            <motion.circle
              key={idx}
              cx="0"
              cy="0"
              r={drop.r}
              fill={idx % 3 === 0 ? rimColor : inkColor}
              stroke={rimColor}
              strokeWidth="1"
              initial={{ x: 0, y: 0, scale: 0.4 }}
              animate={{ x: drop.dx, y: drop.dy, scale: 1 }}
              transition={{ delay: 0.11, duration: 0.13, ease: 'easeOut' }}
            />
          ))}
        </svg>
      </div>
    );
  }

  // Fallback ink-splatter burst curtain when View Transitions API is unavailable
  const spreadScale = Math.ceil((inkDropState.maxRadius * 1.5) / 18);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      <svg
        width="160"
        height="160"
        viewBox="-80 -80 160 160"
        className="fixed left-0 top-0 -translate-x-1/2 -translate-y-1/2 overflow-visible"
        style={{
          left: inkDropState.x,
          top: inkDropState.y,
        }}
      >
        <motion.path
          d={burst.blotPath}
          fill={inkColor}
          stroke={rimColor}
          strokeWidth="0.6"
          initial={{ scale: 1, opacity: 1 }}
          animate={{ scale: spreadScale, opacity: [1, 1, 0] }}
          transition={{
            duration: 1.15,
            times: [0, 0.62, 1],
            ease: [0.25, 0.08, 0.2, 1],
          }}
        />
      </svg>
    </div>
  );
}
