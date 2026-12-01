import React, { useMemo } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { buildSeededSketchRectPath } from '../../utils/sketchPath';

type SketchButtonVariant = 'primary' | 'secondary' | 'ghost';

interface SketchButtonProps {
  children: React.ReactNode;
  variant?: SketchButtonVariant;
  seed?: string;
  href?: string;
  external?: boolean;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  onClick?: () => void;
  className?: string;
  ariaLabel?: string;
}

export function SketchButton({
  children,
  variant = 'primary',
  seed = 'sketch-btn',
  href,
  external = false,
  type = 'button',
  disabled = false,
  onClick,
  className = '',
  ariaLabel,
}: SketchButtonProps) {
  const prefersReducedMotion = useReducedMotion();

  const borderPath = useMemo(
    () => buildSeededSketchRectPath(seed, 200, 60, 2.5, 1.5),
    [seed]
  );

  const baseClasses =
    'group relative inline-flex min-h-[44px] items-center justify-center gap-2 overflow-hidden px-5 py-2.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-transform duration-150 focus-visible:outline-2 focus-visible:outline-offset-3 disabled:opacity-60 disabled:cursor-not-allowed';

  const variantStyle: React.CSSProperties =
    variant === 'primary'
      ? {
          backgroundColor: 'var(--accent-marker)',
          color: 'var(--ink-on-accent)',
          outlineColor: 'var(--accent-marker)',
        }
      : variant === 'secondary'
        ? {
            backgroundColor: 'var(--bg-card)',
            color: 'var(--ink-primary)',
            outlineColor: 'var(--accent-marker)',
          }
        : {
            backgroundColor: 'transparent',
            color: 'var(--ink-primary)',
            outlineColor: 'var(--accent-marker)',
          };

  const innerContent = (
    <>
      {/* Highlighter sweep overlay on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full transition-transform duration-200 ease-out group-hover:translate-x-0 motion-reduce:hidden"
        style={{
          backgroundColor:
            variant === 'primary'
              ? 'var(--ink-primary)'
              : 'var(--accent-secondary)',
          opacity: variant === 'primary' ? 0.14 : 0.35,
        }}
      />

      {/* Tactile seeded SVG border */}
      {variant !== 'ghost' && (
        <svg
          aria-hidden="true"
          viewBox="0 0 200 60"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
        >
          <path
            d={borderPath}
            fill="none"
            stroke="var(--border-ink)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      )}

      {/* Offset ink shadow layer for primary/secondary */}
      <span className="relative z-10 inline-flex items-center gap-2">
        {children}
      </span>
    </>
  );

  if (href) {
    return (
      <motion.a
        href={href}
        target={external ? '_blank' : undefined}
        rel={external ? 'noopener noreferrer' : undefined}
        aria-label={ariaLabel}
        whileHover={prefersReducedMotion ? undefined : { y: -1.5 }}
        whileTap={prefersReducedMotion ? undefined : { y: 1.5 }}
        transition={{ duration: 0.12 }}
        className={`${baseClasses} ${className}`}
        style={{
          ...variantStyle,
          boxShadow:
            variant === 'ghost' ? 'none' : '3px 3px 0px var(--border-ink)',
        }}
      >
        {innerContent}
      </motion.a>
    );
  }

  return (
    <motion.button
      type={type}
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      whileHover={
        disabled || prefersReducedMotion ? undefined : { y: -1.5 }
      }
      whileTap={disabled || prefersReducedMotion ? undefined : { y: 1.5 }}
      transition={{ duration: 0.12 }}
      className={`${baseClasses} cursor-pointer ${className}`}
      style={{
        ...variantStyle,
        boxShadow:
          variant === 'ghost' ? 'none' : '3px 3px 0px var(--border-ink)',
      }}
    >
      {innerContent}
    </motion.button>
  );
}
