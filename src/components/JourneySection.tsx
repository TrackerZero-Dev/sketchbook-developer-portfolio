import { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring } from 'motion/react';
import { useI18n } from '../context/I18nContext';
import { PORTFOLIO_DATA } from '../data/portfolio.data';
import { MarkerHighlight } from './sketch/MarkerHighlight';
import { SectionMarginalia } from './sketch/SectionMarginalia';
import { SketchCard } from './sketch/SketchCard';

export function JourneySection() {
  const { t, pickLocalized, pickLocalizedArray } = useI18n();
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: timelineRef,
    offset: ['start 80%', 'end 65%'],
  });

  const drawnProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 26,
    restDelta: 0.001,
  });

  return (
    <section
      ref={sectionRef}
      id="journey"
      className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20"
    >
      <SectionMarginalia sectionId="journey" containerRef={sectionRef} />
      <div className="mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="font-sketch mb-3 text-4xl font-bold tracking-tight sm:text-5xl">
            <MarkerHighlight variant="circle" seed="journey-title-circle">
              {t.journey.sectionTitle}
            </MarkerHighlight>
          </h2>
          <p
            className="max-w-2xl text-base leading-relaxed"
            style={{ color: 'var(--ink-secondary)' }}
          >
            {t.journey.sectionSubtitle}
          </p>
        </div>

        <p
          className="font-sketch hidden max-w-xs text-lg lg:block"
          style={{
            color: 'var(--ink-secondary)',
            borderInlineStart: '2px dashed var(--accent-marker)',
            paddingInlineStart: '0.75rem',
          }}
        >
          {t.journey.marginNote}
        </p>
      </div>

      {/* Scroll-Drawn Ink Timeline */}
      <div ref={timelineRef} className="relative ps-8 sm:ps-12">
        {/* Vertical Track + Scroll-Animated Ink Stroke */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-2 start-3 w-4 sm:start-5"
        >
          <svg
            viewBox="0 0 16 600"
            preserveAspectRatio="none"
            className="h-full w-full overflow-visible"
          >
            <path
              d="M 8 0 Q 12 150 6 300 Q 2 450 8 600"
              fill="none"
              stroke="var(--border-ink)"
              strokeOpacity="0.22"
              strokeWidth="2"
              strokeDasharray="5 5"
              vectorEffect="non-scaling-stroke"
            />
            <motion.path
              d="M 8 0 Q 12 150 6 300 Q 2 450 8 600"
              fill="none"
              stroke="var(--accent-marker)"
              strokeWidth="2.8"
              strokeLinecap="round"
              vectorEffect="non-scaling-stroke"
              pathLength={prefersReducedMotion ? 1 : undefined}
              style={
                prefersReducedMotion ? undefined : { pathLength: drawnProgress }
              }
            />
          </svg>
        </div>

        <div className="space-y-8">
          {PORTFOLIO_DATA.journey.map((milestone, idx) => (
            <motion.div
              key={milestone.id}
              initial={
                prefersReducedMotion ? false : { opacity: 0, y: 14 }
              }
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.3,
                delay: prefersReducedMotion ? 0 : idx * 0.05,
                ease: [0.16, 1, 0.3, 1],
              }}
              className="relative"
            >
              {/* Hand-drawn node marker on timeline */}
              <span
                aria-hidden="true"
                className="absolute -start-7 top-7 flex h-4 w-4 items-center justify-center rounded-full sm:-start-9"
                style={{
                  backgroundColor: 'var(--bg-paper)',
                  border: '2.5px solid var(--accent-marker)',
                }}
              />

              <SketchCard seed={`journey-${milestone.id}`} accent="none">
                <div className="flex flex-col gap-3">
                  {/* Period & Milestone Type */}
                  <div
                    className="font-mono-tech flex flex-wrap items-center gap-2 text-xs"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    <span
                      className="font-semibold"
                      style={{ color: 'var(--accent-marker)' }}
                    >
                      {milestone.period}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{t.journey.types[milestone.type]}</span>
                  </div>

                  {/* Title & Organization */}
                  <div>
                    <h3 className="font-sketch text-2xl font-bold leading-snug sm:text-3xl">
                      {pickLocalized(milestone.title)}
                    </h3>
                    <p
                      className="text-sm font-medium"
                      style={{ color: 'var(--ink-secondary)' }}
                    >
                      {pickLocalized(milestone.organization)}
                    </p>
                  </div>

                  {/* Description */}
                  <p
                    className="text-sm leading-relaxed sm:text-base"
                    style={{ color: 'var(--ink-primary)' }}
                  >
                    {pickLocalized(milestone.description)}
                  </p>

                  {/* Highlights */}
                  <ul
                    className="mt-1 space-y-1.5 pt-3 text-sm"
                    style={{
                      color: 'var(--ink-secondary)',
                      borderTop: '1px dashed var(--border-ink)',
                    }}
                  >
                    {pickLocalizedArray(milestone.highlights).map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <span
                          aria-hidden="true"
                          className="font-sketch text-lg leading-none"
                          style={{ color: 'var(--accent-marker)' }}
                        >
                          ~
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </SketchCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
