import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Eraser,
  Menu,
  Moon,
  RotateCcw,
  SlidersHorizontal,
  Sun,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { SITE_CONFIG } from '../config/site.config';
import { useI18n } from '../context/I18nContext';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { useTheme } from '../context/ThemeContext';
import { PORTFOLIO_DATA } from '../data/portfolio.data';

function getElementCenter(el: HTMLElement): { x: number; y: number } {
  const rect = el.getBoundingClientRect();
  return {
    x: rect.left + rect.width / 2,
    y: rect.top + rect.height / 2,
  };
}

export function SketchbookNavbar() {
  const {
    themeId,
    setTheme,
    toggleSketchbookChalkboard,
    availableThemes,
    isTransitioning,
  } = useTheme();
  const {
    features,
    toggleFeature,
    resetFeatures,
    inkStrokes,
    clearInkStrokes,
    inkPercent,
    isInkEmpty,
  } = useSiteSettings();
  const { t, pickLocalized } = useI18n();
  const prefersReducedMotion = useReducedMotion();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsContainerRef = useRef<HTMLDivElement>(null);

  const profileName = pickLocalized(PORTFOLIO_DATA.profile.name);
  const isChalkboard = themeId === 'chalkboard';

  useEffect(() => {
    if (!settingsOpen) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSettingsOpen(false);
      }
    };

    const onPointerDown = (event: MouseEvent) => {
      if (
        settingsContainerRef.current &&
        !settingsContainerRef.current.contains(event.target as Node)
      ) {
        setSettingsOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onPointerDown);
    };
  }, [settingsOpen]);

  const handleToggleSketchbookChalkboard = (
    event: React.MouseEvent<HTMLButtonElement>
  ) => {
    const origin = getElementCenter(event.currentTarget);
    toggleSketchbookChalkboard(origin);
  };

  return (
    <header className="sticky top-0 z-30 w-full px-4 pt-3 sm:px-6">
      <div
        className="relative mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-sm px-4 py-2.5 sm:gap-8 sm:px-6"
        style={{
          backgroundColor: 'var(--bg-card)',
          border: '1.8px solid var(--border-ink)',
          boxShadow: '3px 3px 0px var(--border-ink)',
        }}
      >
        {/* Zone 1: Brand Wordmark + Monogram Doodle */}
        <a
          href="#top"
          className="flex shrink-0 items-center gap-2.5 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4"
          style={{
            color: 'var(--ink-primary)',
            outlineColor: 'var(--accent-marker)',
          }}
        >
          <svg
            aria-hidden="true"
            width="28"
            height="28"
            viewBox="0 0 32 32"
            fill="none"
            className="shrink-0"
          >
            <path
              d="M4 6 Q16 3 28 6 Q29 16 27 26 Q16 29 5 26 Q3 16 4 6 Z"
              fill="var(--accent-secondary)"
              fillOpacity="0.45"
              stroke="var(--border-ink)"
              strokeWidth="1.8"
            />
            <text
              x="16"
              y="20"
              textAnchor="middle"
              className="font-sketch"
              fontSize="14"
              fontWeight="700"
              fill="var(--ink-primary)"
            >
              {PORTFOLIO_DATA.profile.monogram}
            </text>
          </svg>
          <span className="font-sketch text-2xl font-bold tracking-tight whitespace-nowrap">
            {profileName}
          </span>
        </a>

        {/* Zone 2: Clean Single-Line Anchor Navigation */}
        <nav
          aria-label={t.nav.projects}
          className="hidden items-center gap-6 md:flex"
        >
          {SITE_CONFIG.navItems.map((item) => (
            <a
              key={item.id}
              href={item.href}
              className="group relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4"
              style={{
                color: 'var(--ink-secondary)',
                outlineColor: 'var(--accent-marker)',
              }}
            >
              <span className="transition-colors group-hover:text-[var(--ink-primary)]">
                {t.nav[item.labelKey]}
              </span>
              <span
                aria-hidden="true"
                className="absolute inset-x-0 -bottom-0.5 h-0.5 origin-left scale-x-0 transition-transform duration-150 group-hover:scale-x-100"
                style={{ backgroundColor: 'var(--accent-marker)' }}
              />
            </a>
          ))}
        </nav>

        {/* Zone 3: Sketchbook/Chalkboard Toggle + Settings Popover + Mobile Drawer */}
        <div
          ref={settingsContainerRef}
          className="relative flex shrink-0 items-center gap-2.5"
        >
          {/* Direct Header Toggle: Sketchbook <-> Chalkboard with Ink Drop Spread */}
          <button
            type="button"
            disabled={isTransitioning}
            onClick={handleToggleSketchbookChalkboard}
            aria-label={t.nav.toggleThemeLabel}
            aria-pressed={isChalkboard}
            title={t.nav.toggleThemeLabel}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-sm shrink-0 transition-transform duration-150 hover:-translate-y-0.5 disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              backgroundColor: 'var(--surface-muted)',
              color: 'var(--ink-primary)',
              border: '1.5px solid var(--border-ink)',
              boxShadow: '2px 2px 0px var(--border-ink)',
              outlineColor: 'var(--accent-marker)',
            }}
          >
            {isChalkboard ? (
              <Sun size={17} style={{ color: 'var(--accent-marker)' }} />
            ) : (
              <Moon size={17} style={{ color: 'var(--accent-marker)' }} />
            )}
          </button>

          {/* Header Settings Button (Feature Flags & All Themes) */}
          <button
            type="button"
            onClick={() => {
              setSettingsOpen((prev) => !prev);
              setMobileOpen(false);
            }}
            aria-expanded={settingsOpen}
            aria-haspopup="dialog"
            aria-label={t.nav.settingsLabel}
            title={t.nav.settingsLabel}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-sm transition-transform duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              backgroundColor: settingsOpen
                ? 'var(--accent-marker)'
                : 'var(--bg-card)',
              color: settingsOpen
                ? 'var(--ink-on-accent)'
                : 'var(--ink-primary)',
              border: '1.5px solid var(--border-ink)',
              boxShadow: '2px 2px 0px var(--border-ink)',
              outlineColor: 'var(--accent-marker)',
            }}
          >
            <SlidersHorizontal size={17} />
          </button>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => {
              setMobileOpen((prev) => !prev);
              setSettingsOpen(false);
            }}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? t.nav.menuClose : t.nav.menuOpen}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-sm md:hidden focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{
              color: 'var(--ink-primary)',
              border: '1.5px solid var(--border-ink)',
              backgroundColor: 'var(--surface-muted)',
              outlineColor: 'var(--accent-marker)',
            }}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          {/* Settings Popover Panel */}
          <AnimatePresence>
            {settingsOpen && (
              <motion.div
                role="dialog"
                aria-label={t.settings.title}
                initial={
                  prefersReducedMotion
                    ? { opacity: 1 }
                    : { opacity: 0, y: -6, scale: 0.98 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: -6, scale: 0.98 }
                }
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="fixed inset-x-4 top-[72px] z-40 max-h-[calc(100vh-96px)] overflow-y-auto rounded-sm p-5 sm:absolute sm:inset-x-auto sm:end-0 sm:top-full sm:mt-3 sm:w-88"
                style={{
                  backgroundColor: 'var(--bg-card)',
                  color: 'var(--ink-primary)',
                  border: '2px solid var(--border-ink)',
                  boxShadow: '5px 5px 0px var(--border-ink)',
                }}
              >
                {/* Header */}
                <div
                  className="mb-4 flex items-center justify-between pb-2.5"
                  style={{ borderBottom: '1.5px dashed var(--border-ink)' }}
                >
                  <h2 className="font-sketch text-2xl font-bold">
                    {t.settings.title}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setSettingsOpen(false)}
                    aria-label={t.nav.menuClose}
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2"
                    style={{
                      color: 'var(--ink-secondary)',
                      outlineColor: 'var(--accent-marker)',
                    }}
                  >
                    <X size={16} />
                  </button>
                </div>

                {/* All Available Themes */}
                <div className="mb-5">
                  <p
                    className="font-mono-tech mb-2.5 text-xs font-semibold"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    {t.settings.themesHeading}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {availableThemes.map((item) => {
                      const active = item.id === themeId;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          disabled={isTransitioning}
                          aria-pressed={active}
                          onClick={(e) =>
                            setTheme(item.id, getElementCenter(e.currentTarget))
                          }
                          className="flex min-h-[40px] cursor-pointer items-center justify-between gap-2 rounded-sm px-2.5 py-2 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                          style={{
                            backgroundColor: active
                              ? 'var(--surface-muted)'
                              : 'var(--bg-paper)',
                            color: 'var(--ink-primary)',
                            border: active
                              ? '2px solid var(--accent-marker)'
                              : '1.2px solid var(--border-ink)',
                            outlineColor: 'var(--accent-marker)',
                          }}
                        >
                          <span className="flex items-center gap-2 truncate">
                            <span
                              className="h-3.5 w-3.5 shrink-0 rounded-full"
                              style={{
                                backgroundColor: item.swatchColors[0],
                                border: `2px solid ${item.swatchColors[2]}`,
                              }}
                            />
                            <span className="truncate">
                              {t.themes[item.labelKey]}
                            </span>
                          </span>
                          {active && (
                            <Check
                              size={13}
                              style={{ color: 'var(--accent-marker)' }}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Combined Custom Ink Nib Cursor & Page Ink Drawings */}
                <div className="mb-4">
                  <p
                    className="font-mono-tech mb-2.5 text-xs font-semibold"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    {t.settings.inkCursorHeading}
                  </p>

                  <div
                    className="rounded-sm p-3"
                    style={{
                      backgroundColor: 'var(--surface-muted)',
                      border: '1px solid var(--border-ink)',
                    }}
                  >
                    {/* Custom Ink Nib Cursor Toggle */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold leading-tight">
                          {t.settings.features.enableCustomCursor.label}
                        </p>
                        <p
                          className="mt-0.5 text-[11px] leading-snug"
                          style={{ color: 'var(--ink-secondary)' }}
                        >
                          {t.settings.features.enableCustomCursor.description}
                        </p>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-checked={features.enableCustomCursor}
                        aria-label={t.settings.features.enableCustomCursor.label}
                        onClick={() => toggleFeature('enableCustomCursor')}
                        className="relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                        style={{
                          backgroundColor: features.enableCustomCursor
                            ? 'var(--accent-marker)'
                            : 'var(--bg-paper)',
                          border: '1.5px solid var(--border-ink)',
                          outlineColor: 'var(--accent-marker)',
                        }}
                      >
                        <span
                          className={`inline-block h-4 w-4 rounded-full transition-transform duration-150 ${
                            features.enableCustomCursor
                              ? 'translate-x-5'
                              : 'translate-x-0'
                          }`}
                          style={{
                            backgroundColor: features.enableCustomCursor
                              ? 'var(--ink-on-accent)'
                              : 'var(--ink-primary)',
                          }}
                        />
                      </button>
                    </div>

                    {/* Page Ink Drawings Controls (only visible when Custom Ink Nib Cursor is enabled) */}
                    {features.enableCustomCursor && (
                      <div
                        className="mt-3 pt-3"
                        style={{
                          borderTop: '1px dashed var(--border-ink)',
                        }}
                      >
                        <div className="mb-1.5 flex items-center justify-between gap-2">
                          <p
                            className="font-mono-tech text-xs font-semibold"
                            style={{ color: 'var(--ink-secondary)' }}
                          >
                            {t.settings.drawingsHeading}
                          </p>
                          <span
                            className="font-mono-tech text-xs"
                            style={{ color: 'var(--ink-secondary)' }}
                          >
                            {inkStrokes.length}
                          </span>
                        </div>

                        <p
                          className="mb-2.5 text-[11px] leading-snug"
                          style={{
                            color: isInkEmpty
                              ? 'var(--accent-marker)'
                              : 'var(--ink-secondary)',
                          }}
                        >
                          {isInkEmpty
                            ? t.settings.inkEmptyHint
                            : t.settings.noDrawingsNote}
                        </p>

                        {/* Nib Ink Reserve Meter */}
                        <div className="mb-3">
                          <div className="mb-1 flex items-center justify-between text-[11px]">
                            <span style={{ color: 'var(--ink-secondary)' }}>
                              {t.settings.inkRemaining}
                            </span>
                            <span
                              className="font-mono-tech font-semibold"
                              style={{
                                color: isInkEmpty
                                  ? 'var(--accent-marker)'
                                  : 'var(--ink-primary)',
                              }}
                            >
                              {inkPercent}%
                            </span>
                          </div>
                          <div
                            className="h-2 w-full overflow-hidden rounded-full"
                            style={{
                              backgroundColor: 'var(--bg-paper)',
                              border: '1px solid var(--border-ink)',
                            }}
                          >
                            <div
                              className="h-full transition-all duration-150"
                              style={{
                                width: `${inkPercent}%`,
                                backgroundColor: 'var(--accent-marker)',
                              }}
                            />
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={inkStrokes.length === 0 && !isInkEmpty}
                          onClick={clearInkStrokes}
                          className="flex min-h-[38px] w-full cursor-pointer items-center justify-center gap-2 rounded-sm px-3 py-1.5 text-xs font-semibold transition-opacity disabled:cursor-not-allowed disabled:opacity-45 focus-visible:outline-2 focus-visible:outline-offset-2"
                          style={{
                            backgroundColor: 'var(--bg-card)',
                            color: 'var(--ink-primary)',
                            border: '1.5px solid var(--border-ink)',
                            outlineColor: 'var(--accent-marker)',
                          }}
                        >
                          <Eraser
                            size={14}
                            style={{ color: 'var(--accent-marker)' }}
                          />
                          <span>{t.settings.clearDrawings}</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Reset Defaults */}
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={resetFeatures}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
                    style={{
                      color: 'var(--ink-secondary)',
                      outlineColor: 'var(--accent-marker)',
                    }}
                  >
                    <RotateCcw size={13} />
                    <span>{t.settings.resetDefaults}</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Mobile Drawer styled like torn notebook tabs */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={{ duration: 0.16 }}
            className="mx-auto mt-2 max-w-6xl rounded-sm p-4 md:hidden"
            style={{
              backgroundColor: 'var(--bg-card)',
              border: '1.8px solid var(--border-ink)',
              boxShadow: '4px 4px 0px var(--border-ink)',
            }}
          >
            <nav className="flex flex-col gap-2">
              {SITE_CONFIG.navItems.map((item, idx) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] items-center justify-between rounded-sm px-3 py-2 text-base font-medium transition-colors"
                  style={{
                    backgroundColor: 'var(--surface-muted)',
                    color: 'var(--ink-primary)',
                    borderInlineStart: '4px solid var(--accent-marker)',
                  }}
                >
                  <span>{t.nav[item.labelKey]}</span>
                  <span
                    className="font-mono-tech text-xs"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    0{idx + 1}
                  </span>
                </a>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
