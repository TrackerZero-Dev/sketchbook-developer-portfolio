import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { flushSync } from 'react-dom';
import { SITE_CONFIG } from '../config/site.config';
import { THEME_ORDER, THEMES_CONFIG } from '../config/themes.config';
import type { ThemeDefinition, ThemeId } from '../types/portfolio.types';

export interface InkTransitionOrigin {
  x: number;
  y: number;
}

export interface InkDropVisualState {
  id: number;
  phase: 'drop' | 'fallback-spread';
  x: number;
  y: number;
  maxRadius: number;
  targetTheme: ThemeId;
}

interface ThemeContextValue {
  themeId: ThemeId;
  theme: ThemeDefinition;
  setTheme: (id: ThemeId, origin?: InkTransitionOrigin) => void;
  toggleSketchbookChalkboard: (origin?: InkTransitionOrigin) => void;
  availableThemes: ThemeDefinition[];
  isTransitioning: boolean;
  inkDropState: InkDropVisualState | null;
}

const STORAGE_KEY = 'sketchbook_portfolio_theme';

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function isValidTheme(value: string | null): value is ThemeId {
  return value !== null && THEME_ORDER.includes(value as ThemeId);
}

function applyThemeToRoot(theme: ThemeDefinition): void {
  const root = document.documentElement;
  root.setAttribute('data-theme', theme.id);
  root.setAttribute('data-pattern', theme.patternType);
  root.style.colorScheme = theme.isDark ? 'dark' : 'light';

  Object.entries(theme.cssVars).forEach(([cssVar, value]) => {
    root.style.setProperty(cssVar, value);
  });

  try {
    window.localStorage.setItem(STORAGE_KEY, theme.id);
  } catch {
    // Ignore storage restrictions
  }
}

function buildInkSplatterPolygon(
  cx: number,
  cy: number,
  baseRadius: number,
  fingerStrength: number,
  seedOffset: number
): string {
  const numPts = 20;
  const pts: string[] = [];

  for (let i = 0; i < numPts; i += 1) {
    const angle = (i / numPts) * Math.PI * 2;
    const finger =
      Math.sin(angle * 6 + seedOffset) * 0.5 +
      Math.cos(angle * 4 - seedOffset * 0.7) * 0.35 +
      Math.sin(angle * 10 + 0.9) * 0.15;
    const r = Math.max(4, baseRadius * (1 + finger * fingerStrength));
    const px = Math.round(cx + Math.cos(angle) * r);
    const py = Math.round(cy + Math.sin(angle) * r);
    pts.push(`${px}px ${py}px`);
  }

  return `polygon(${pts.join(', ')})`;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [themeId, setThemeId] = useState<ThemeId>(() => {
    if (typeof window === 'undefined') {
      return SITE_CONFIG.defaultTheme;
    }
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (isValidTheme(saved)) {
        return saved;
      }
    } catch {
      // Ignore storage restrictions
    }
    return SITE_CONFIG.defaultTheme;
  });

  const [inkDropState, setInkDropState] = useState<InkDropVisualState | null>(
    null
  );
  const [isTransitioning, setIsTransitioning] = useState(false);
  const transitioningRef = useRef(false);
  const transitionCounterRef = useRef(0);

  const theme = THEMES_CONFIG[themeId];

  useEffect(() => {
    applyThemeToRoot(theme);
  }, [theme]);

  const setTheme = useCallback(
    (nextId: ThemeId, origin?: InkTransitionOrigin) => {
      if (nextId === themeId || transitioningRef.current) {
        return;
      }

      const nextTheme = THEMES_CONFIG[nextId];
      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (prefersReducedMotion || typeof document === 'undefined') {
        applyThemeToRoot(nextTheme);
        setThemeId(nextId);
        return;
      }

      const x = origin?.x ?? window.innerWidth / 2;
      const y = origin?.y ?? 40;
      const maxRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      transitioningRef.current = true;
      setIsTransitioning(true);
      transitionCounterRef.current += 1;
      const transitionUid = transitionCounterRef.current;

      const docWithViewTransition = document as Document & {
        startViewTransition?: (cb: () => void) => {
          ready: Promise<void>;
          finished: Promise<void>;
        };
      };

      const supportsViewTransition =
        typeof docWithViewTransition.startViewTransition === 'function';

      // Phase 1: Render ink drop impact + splatter droplets bursting from (x, y)
      setInkDropState({
        id: transitionUid,
        phase: 'drop',
        x,
        y,
        maxRadius,
        targetTheme: nextId,
      });

      window.setTimeout(() => {
        if (supportsViewTransition && docWithViewTransition.startViewTransition) {
          flushSync(() => {
            setInkDropState(null);
          });

          const transition = docWithViewTransition.startViewTransition(() => {
            applyThemeToRoot(nextTheme);
            flushSync(() => {
              setThemeId(nextId);
            });
          });

          transition.ready
            .then(() => {
              const seed = transitionUid * 1.7;
              document.documentElement.animate(
                {
                  clipPath: [
                    buildInkSplatterPolygon(x, y, 24, 0.34, seed),
                    buildInkSplatterPolygon(
                      x,
                      y,
                      maxRadius * 0.36,
                      0.3,
                      seed + 0.35
                    ),
                    buildInkSplatterPolygon(
                      x,
                      y,
                      maxRadius * 0.86,
                      0.2,
                      seed + 0.7
                    ),
                    buildInkSplatterPolygon(
                      x,
                      y,
                      maxRadius * 1.48,
                      0.04,
                      seed + 0.9
                    ),
                  ],
                },
                {
                  duration: 1180,
                  easing: 'cubic-bezier(0.25, 0.08, 0.2, 1)',
                  fill: 'both',
                  pseudoElement: '::view-transition-new(root)',
                }
              );
            })
            .catch(() => {
              // Ignore if aborted
            });

          transition.finished.finally(() => {
            transitioningRef.current = false;
            setIsTransitioning(false);
          });
        } else {
          setInkDropState({
            id: transitionUid,
            phase: 'fallback-spread',
            x,
            y,
            maxRadius,
            targetTheme: nextId,
          });

          window.setTimeout(() => {
            applyThemeToRoot(nextTheme);
            setThemeId(nextId);
          }, 620);

          window.setTimeout(() => {
            setInkDropState(null);
            transitioningRef.current = false;
            setIsTransitioning(false);
          }, 1180);
        }
      }, 240);
    },
    [themeId]
  );

  const toggleSketchbookChalkboard = useCallback(
    (origin?: InkTransitionOrigin) => {
      const nextTheme: ThemeId =
        themeId === 'chalkboard' ? 'sketchbook' : 'chalkboard';
      setTheme(nextTheme, origin);
    },
    [themeId, setTheme]
  );

  const availableThemes = THEME_ORDER.map((id) => THEMES_CONFIG[id]);

  return (
    <ThemeContext.Provider
      value={{
        themeId,
        theme,
        setTheme,
        toggleSketchbookChalkboard,
        availableThemes,
        isTransitioning,
        inkDropState,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return ctx;
}
