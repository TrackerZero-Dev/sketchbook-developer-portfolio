import { useRef } from 'react';
import { useI18n } from '../context/I18nContext';
import { PORTFOLIO_DATA } from '../data/portfolio.data';
import { MarkerHighlight } from './sketch/MarkerHighlight';
import { SectionMarginalia } from './sketch/SectionMarginalia';
import { SketchCard } from './sketch/SketchCard';

export function ToolboxSection() {
  const { t, pickLocalized } = useI18n();
  const sectionRef = useRef<HTMLElement>(null);

  return (
    <section
      ref={sectionRef}
      id="toolbox"
      className="relative mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20"
    >
      <SectionMarginalia sectionId="toolbox" containerRef={sectionRef} />
      <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="font-sketch mb-3 text-4xl font-bold tracking-tight sm:text-5xl">
            <MarkerHighlight variant="underline" seed="toolbox-title-mark">
              {t.toolbox.sectionTitle}
            </MarkerHighlight>
          </h2>
          <p
            className="max-w-2xl text-base leading-relaxed"
            style={{ color: 'var(--ink-secondary)' }}
          >
            {t.toolbox.sectionSubtitle}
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
          {t.toolbox.marginNote}
        </p>
      </div>

      {/* Major Technology Tiles Only */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {PORTFOLIO_DATA.skills.map((tile, index) => (
          <SketchCard
            key={tile.id}
            seed={`skill-tile-${tile.id}`}
            accent={index === 0 ? 'tape' : index === 5 ? 'pin' : 'none'}
          >
            <div className="flex h-full flex-col justify-between gap-3">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="font-sketch text-2xl font-bold leading-tight sm:text-[1.65rem]">
                  {tile.name}
                </h3>
                <span
                  className="font-mono-tech tabular-nums text-xs"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  0{index + 1}
                </span>
              </div>
              <p
                className="text-sm leading-relaxed"
                style={{ color: 'var(--ink-secondary)' }}
              >
                {pickLocalized(tile.focus)}
              </p>
            </div>
          </SketchCard>
        ))}
      </div>
    </section>
  );
}
