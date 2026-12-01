import React, { useMemo } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  buildSeededSecondaryStroke,
  buildSeededSketchRectPath,
} from '../../utils/sketchPath';

export interface SketchCardCornerPeel {
  primary: string;
  secondary: string;
}

interface SketchCardProps {
  seed: string;
  children: React.ReactNode;
  className?: string;
  accent?: 'tape' | 'pin' | 'none';
  variant?: 'default' | 'sticky';
  cornerPeel?: SketchCardCornerPeel;
  interactive?: boolean;
  onClick?: () => void;
  ariaLabel?: string;
}

export function SketchCard({
  seed,
  children,
  className = '',
  accent = 'none',
  variant = 'default',
  cornerPeel,
  interactive = false,
  onClick,
  ariaLabel,
}: SketchCardProps) {
  const prefersReducedMotion = useReducedMotion();

  const { primaryPath, secondaryPath } = useMemo(() => {
    return {
      primaryPath: buildSeededSketchRectPath(seed, 400, 280, 4, 2.2),
      secondaryPath: buildSeededSecondaryStroke(seed, 400, 280, 5.5),
    };
  }, [seed]);

  const cardSurface = (
    <div
      className={`group relative rounded-sm p-6 sm:p-7 transition-shadow duration-200 ${className}`}
      style={{
        backgroundColor: 'var(--bg-card)',
        color: 'var(--ink-primary)',
        boxShadow:
          variant === 'sticky'
            ? '5px 6px 0px var(--border-ink)'
            : undefined,
      }}
    >
      {/* Deterministic seeded SVG hand-drawn border */}
      <svg
        aria-hidden="true"
        viewBox="0 0 400 280"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        <path
          d={primaryPath}
          fill="none"
          stroke="var(--border-ink)"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d={secondaryPath}
          fill="none"
          stroke="var(--border-ink)"
          strokeOpacity="0.28"
          strokeWidth="1"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* Masking tape accent */}
      {accent === 'tape' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 -rotate-2 rounded-[1px]"
          style={{
            backgroundColor: 'var(--tape-bg)',
            borderInline: '1px dashed var(--border-ink)',
            opacity: 0.9,
          }}
        />
      )}

      {/* Corner thumbtack pin accent */}
      {accent === 'pin' && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute -top-2 ${
            cornerPeel ? 'end-24' : 'end-5'
          } flex h-4 w-4 items-center justify-center rounded-full`}
          style={{
            backgroundColor: 'var(--accent-marker)',
            border: '1.5px solid var(--border-ink)',
          }}
        >
          <span
            className="h-1 w-1 rounded-full"
            style={{ backgroundColor: 'var(--ink-on-accent)' }}
          />
        </span>
      )}

      {/* Folded Paper Page-Corner Peel */}
      {cornerPeel && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute top-0 end-0 z-20 h-[20px] w-[20px] overflow-hidden group-hover:h-[84px] group-hover:w-[84px] group-focus-within:h-[84px] group-focus-within:w-[84px] ${
            prefersReducedMotion ? '' : 'transition-all duration-200 ease-out'
          }`}
        >
          {/* Underlying paper pocket revealed underneath */}
          <div
            className="absolute inset-0 flex flex-col items-end justify-start p-2 text-right"
            style={{
              backgroundColor: 'var(--bg-paper)',
              clipPath: 'polygon(0 0, 100% 0, 100% 100%)',
            }}
          >
            <div
              className={`opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 ${
                prefersReducedMotion ? '' : 'transition-opacity duration-150 delay-75'
              }`}
            >
              <p
                className="font-mono-tech text-[11px] font-bold leading-tight"
                style={{ color: 'var(--accent-marker)' }}
              >
                {cornerPeel.primary}
              </p>
              <p
                className="font-mono-tech text-[10px] leading-tight"
                style={{ color: 'var(--ink-secondary)' }}
              >
                {cornerPeel.secondary}
              </p>
            </div>
          </div>

          {/* Folded-over page flap & ink crease */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
          >
            <polygon
              points="0,0 0,100 100,100"
              fill="var(--surface-muted)"
              stroke="var(--border-ink)"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      )}

      <div className="relative z-10">{children}</div>
    </div>
  );

  if (interactive && onClick) {
    return (
      <motion.div
        whileHover={
          prefersReducedMotion ? undefined : { y: -3, rotate: -0.35 }
        }
        whileTap={prefersReducedMotion ? undefined : { scale: 0.99 }}
        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
        className="h-full"
      >
        <div
          role="button"
          tabIndex={0}
          aria-label={ariaLabel}
          onClick={onClick}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onClick();
            }
          }}
          className="block h-full cursor-pointer rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4"
          style={{ outlineColor: 'var(--accent-marker)' }}
        >
          {cardSurface}
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      whileHover={
        interactive && !prefersReducedMotion ? { y: -2 } : undefined
      }
      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
      className="h-full"
    >
      {cardSurface}
    </motion.div>
  );
}
