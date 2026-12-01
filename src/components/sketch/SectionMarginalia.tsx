import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { useI18n } from '../../context/I18nContext';
import {
  type MarginaliaItem,
  useScrollMarginalia,
} from '../../hooks/useScrollMarginalia';
import type { LocaleDictionary } from '../../types/portfolio.types';

type MarginaliaSectionKey = keyof LocaleDictionary['marginalia']['thoughts'];

interface SectionMarginaliaProps {
  sectionId: MarginaliaSectionKey;
  containerRef: React.RefObject<HTMLElement | null>;
  checkpoints?: number[];
}

function getPlacementStyle(
  item: MarginaliaItem,
  scrollProgress: number,
  reducedMotion: boolean
): React.CSSProperties {
  const driftY = reducedMotion
    ? 0
    : Math.round((scrollProgress - 0.5) * 10 * item.parallaxDirection * 10) /
      10;

  const baseTransform = `rotate(${item.rotationDeg}deg) scale(${item.scale}) translate3d(0, ${driftY}px, 0)`;

  switch (item.placement) {
    case 'outer-start':
      return {
        top: `${item.verticalPercent}%`,
        insetInlineStart: '-7.75rem',
        transform: baseTransform,
      };
    case 'outer-end':
      return {
        top: `${item.verticalPercent}%`,
        insetInlineEnd: '-7.25rem',
        transform: baseTransform,
      };
    case 'bottom-whitespace':
      return {
        bottom: '0.75rem',
        insetInlineStart: `${item.horizontalPercent}%`,
        transform: baseTransform,
      };
    case 'top-whitespace':
    default:
      return {
        top: '0.85rem',
        insetInlineStart: `${item.horizontalPercent}%`,
        transform: baseTransform,
      };
  }
}

export function SectionMarginalia({
  sectionId,
  containerRef,
  checkpoints,
}: SectionMarginaliaProps) {
  const { t } = useI18n();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const thoughts = t.marginalia.thoughts[sectionId];

  const { items, scrollProgress } = useScrollMarginalia({
    sectionId,
    containerRef,
    thoughts,
    checkpoints,
  });

  if (items.length === 0) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 hidden overflow-visible md:block"
    >
      {items.map((item) => {
        const strokeColor = item.useMarkerAccent
          ? 'var(--accent-marker)'
          : 'var(--ink-secondary)';
        const isOuter = item.placement === 'outer-end';

        return (
          <div
            key={item.id}
            className={`pointer-events-none absolute flex items-center select-none ${
              isOuter ? 'w-24 flex-col gap-1 text-center' : 'flex-row gap-2'
            }`}
            style={getPlacementStyle(item, scrollProgress, prefersReducedMotion)}
          >
            <svg
              width="34"
              height="34"
              viewBox="0 0 44 44"
              fill="none"
              className="shrink-0 overflow-visible"
            >
              {item.paths.map((pathD, pathIdx) => (
                <motion.path
                  key={`${item.id}-p-${pathIdx}`}
                  d={pathD}
                  stroke={strokeColor}
                  strokeOpacity={item.useMarkerAccent ? 0.72 : 0.56}
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  initial={
                    prefersReducedMotion
                      ? false
                      : { pathLength: 0, opacity: 0 }
                  }
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{
                    duration: 0.45,
                    delay: pathIdx * 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                />
              ))}
            </svg>

            {item.thought && (
              <motion.span
                initial={
                  prefersReducedMotion ? false : { opacity: 0, x: -4 }
                }
                animate={{ opacity: 0.76, x: 0 }}
                transition={{ duration: 0.3, delay: 0.12 }}
                className={`font-sketch text-base leading-none ${
                  isOuter
                    ? 'max-w-[96px] leading-tight'
                    : 'max-w-[155px] whitespace-nowrap'
                }`}
                style={{ color: strokeColor }}
              >
                {item.thought}
              </motion.span>
            )}
          </div>
        );
      })}
    </div>
  );
}
