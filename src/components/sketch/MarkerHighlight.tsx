import React, { useMemo } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  buildSeededCircleLoopPath,
  buildSeededUnderlinePath,
} from '../../utils/sketchPath';

type HighlightVariant = 'underline' | 'circle' | 'sweep';

interface MarkerHighlightProps {
  children: React.ReactNode;
  variant?: HighlightVariant;
  seed?: string;
  className?: string;
}

export function MarkerHighlight({
  children,
  variant = 'underline',
  seed = 'marker-highlight',
  className = '',
}: MarkerHighlightProps) {
  const prefersReducedMotion = useReducedMotion();

  const pathData = useMemo(() => {
    if (variant === 'circle') {
      return buildSeededCircleLoopPath(seed, 220, 64);
    }
    if (variant === 'sweep') {
      return buildSeededUnderlinePath(`${seed}-sweep`, 240, 18, 2.5);
    }
    return buildSeededUnderlinePath(seed, 240, 12, 3);
  }, [seed, variant]);

  if (variant === 'sweep') {
    return (
      <span className={`relative inline-block px-1 ${className}`}>
        <motion.span
          aria-hidden="true"
          initial={prefersReducedMotion ? { scaleX: 1 } : { scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none absolute inset-x-0 bottom-0.5 top-1.5 -z-0 origin-left rtl:origin-right -rotate-1 rounded-xs"
          style={{
            backgroundColor: 'var(--accent-secondary)',
            opacity: 0.42,
          }}
        />
        <span className="relative z-10">{children}</span>
      </span>
    );
  }

  return (
    <span className={`relative inline-block ${className}`}>
      <span className="relative z-10">{children}</span>
      <svg
        aria-hidden="true"
        viewBox={variant === 'circle' ? '0 0 220 64' : '0 0 240 20'}
        preserveAspectRatio="none"
        className={
          variant === 'circle'
            ? 'pointer-events-none absolute -inset-x-3 -inset-y-2 h-[calc(100%+16px)] w-[calc(100%+24px)] overflow-visible'
            : 'pointer-events-none absolute -bottom-1.5 inset-x-0 h-3.5 w-full overflow-visible'
        }
      >
        <motion.path
          d={pathData}
          fill="none"
          stroke="var(--accent-marker)"
          strokeWidth={variant === 'circle' ? 2.5 : 3.4}
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          initial={prefersReducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
          whileInView={{ pathLength: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
    </span>
  );
}
