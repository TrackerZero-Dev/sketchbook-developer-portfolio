import { ArrowUp } from 'lucide-react';
import { useI18n } from '../context/I18nContext';
import { PORTFOLIO_DATA } from '../data/portfolio.data';

export function Footer() {
  const { t, pickLocalized } = useI18n();
  const year = new Date().getFullYear();

  return (
    <footer
      className="mx-auto max-w-6xl px-4 pb-12 pt-8 sm:px-6"
      style={{ borderTop: '1.5px dashed var(--border-ink)' }}
    >
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div
          className="font-mono-tech flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs"
          style={{ color: 'var(--ink-secondary)' }}
        >
          <span>{pickLocalized(PORTFOLIO_DATA.profile.name)}</span>
          <span aria-hidden="true">·</span>
          <span>{year}</span>
          <span aria-hidden="true">·</span>
          <span>{t.footer.craftedNote}</span>
        </div>

        <a
          href="#top"
          className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-semibold whitespace-nowrap hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
          style={{
            color: 'var(--ink-primary)',
            outlineColor: 'var(--accent-marker)',
          }}
        >
          <span>{t.footer.backToTop}</span>
          <ArrowUp size={14} />
        </a>
      </div>
    </footer>
  );
}
