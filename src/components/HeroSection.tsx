import { useRef } from 'react';
import { ArrowDownRight, Mail, MapPin } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useI18n } from '../context/I18nContext';
import { PORTFOLIO_DATA } from '../data/portfolio.data';
import { DeveloperDoodle } from './sketch/DeveloperDoodle';
import { MarkerHighlight } from './sketch/MarkerHighlight';
import { SectionMarginalia } from './sketch/SectionMarginalia';
import { SketchButton } from './sketch/SketchButton';

export function HeroSection() {
  const { t, pickLocalized } = useI18n();
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const { profile } = PORTFOLIO_DATA;

  const fullHeadline = pickLocalized(profile.headline);
  const highlightPhrase = pickLocalized(profile.headlineHighlight);
  const highlightIndex = fullHeadline.indexOf(highlightPhrase);

  const renderHeadline = () => {
    if (highlightIndex === -1 || !highlightPhrase) {
      return fullHeadline;
    }
    const before = fullHeadline.slice(0, highlightIndex);
    const after = fullHeadline.slice(highlightIndex + highlightPhrase.length);
    return (
      <>
        {before}
        <MarkerHighlight variant="underline" seed="hero-headline-mark">
          {highlightPhrase}
        </MarkerHighlight>
        {after}
      </>
    );
  };

  return (
    <section
      ref={sectionRef}
      id="top"
      className="relative mx-auto max-w-6xl px-4 pb-16 pt-12 sm:px-6 lg:pb-24 lg:pt-20"
    >
      <SectionMarginalia sectionId="hero" containerRef={sectionRef} />
      <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
        {/* Left/Start Column: Editorial Sketchbook Intro */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7"
        >
          {/* Ink Rubber Availability Stamp */}
          <div className="mb-5 inline-block -rotate-1">
            <span
              className="font-mono-tech inline-flex items-center px-3 py-1 text-xs font-semibold tracking-wide"
              style={{
                color: 'var(--accent-marker)',
                border: '2px dashed var(--accent-marker)',
                backgroundColor: 'var(--bg-card)',
              }}
            >
              {t.hero.availabilityStamp}
            </span>
          </div>

          {/* Unboxed Role & Degree Metadata */}
          <div
            className="font-mono-tech mb-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm"
            style={{ color: 'var(--ink-secondary)' }}
          >
            <span>{pickLocalized(profile.role)}</span>
            <span aria-hidden="true">·</span>
            <span>{pickLocalized(profile.degreeBadge)}</span>
          </div>

          {/* Balanced Display Headline */}
          <h1
            className="font-sketch mb-6 max-w-2xl text-[clamp(2.45rem,4.8vw,4.1rem)] font-bold leading-[1.08] tracking-tight"
            style={{
              color: 'var(--ink-primary)',
              textWrap: 'balance',
            }}
          >
            {renderHeadline()}
          </h1>

          {/* Lead Bio */}
          <p
            className="mb-7 max-w-[62ch] text-base leading-relaxed sm:text-lg"
            style={{ color: 'var(--ink-secondary)' }}
          >
            {pickLocalized(profile.shortBio)}
          </p>

          {/* Location & Availability unboxed line */}
          <div
            className="mb-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm"
            style={{ color: 'var(--ink-secondary)' }}
          >
            <span className="inline-flex items-center gap-1.5">
              <MapPin size={15} style={{ color: 'var(--accent-marker)' }} />
              <span>{pickLocalized(profile.location)}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tech text-xs sm:text-sm">
              {pickLocalized(profile.availabilityNote)}
            </span>
          </div>

          {/* Primary CTAs */}
          <div className="flex flex-wrap items-center gap-4">
            <SketchButton
              href="#projects"
              variant="primary"
              seed="hero-cta-projects"
            >
              <span>{t.hero.exploreProjects}</span>
              <ArrowDownRight size={17} />
            </SketchButton>

            <SketchButton
              href="#contact"
              variant="secondary"
              seed="hero-cta-contact"
            >
              <Mail size={16} />
              <span>{t.hero.getInTouch}</span>
            </SketchButton>
          </div>
        </motion.div>

        {/* Right/End Column: Hand-drawn Developer Doodle + Margin Annotation */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="relative lg:col-span-5"
        >
          <DeveloperDoodle />

          {/* Handwritten Margin Note on Desktop Spread */}
          <aside
            aria-hidden="true"
            className="font-sketch mt-4 hidden max-w-xs rotate-1 rounded-sm px-3 py-2 text-lg leading-snug lg:ms-auto lg:block"
            style={{
              color: 'var(--ink-secondary)',
              borderInlineStart: '2px dashed var(--accent-marker)',
            }}
          >
            {t.hero.marginNote}
          </aside>
        </motion.div>
      </div>
    </section>
  );
}
