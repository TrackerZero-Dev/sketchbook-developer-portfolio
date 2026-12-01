import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { SITE_CONFIG } from '../config/site.config';
import type { SiteConfig } from '../types/portfolio.types';

export type FeatureFlagKey = keyof SiteConfig['features'];
export type FeatureFlags = SiteConfig['features'];

export const MAX_INK_CAPACITY = 8800; // px of stroke length before refill needed

export interface InkPoint {
  x: number;
  y: number;
}

export interface InkStroke {
  id: string;
  points: InkPoint[];
  inkCost: number;
}

interface SiteSettingsContextValue {
  features: FeatureFlags;
  toggleFeature: (key: FeatureFlagKey) => void;
  setFeature: (key: FeatureFlagKey, value: boolean) => void;
  resetFeatures: () => void;
  inkStrokes: InkStroke[];
  setInkStrokes: React.Dispatch<React.SetStateAction<InkStroke[]>>;
  addInkStroke: (stroke: InkStroke) => void;
  clearInkStrokes: () => void;
  remainingInk: number;
  setRemainingInk: React.Dispatch<React.SetStateAction<number>>;
  inkPercent: number;
  isInkEmpty: boolean;
  isDrawing: boolean;
  setIsDrawing: (drawing: boolean) => void;
  isRefilling: boolean;
  setIsRefilling: (refilling: boolean) => void;
  holdProgress: number;
  setHoldProgress: (progress: number) => void;
}

const STORAGE_KEY = 'sketchbook_portfolio_features_v2';

const SiteSettingsContext = createContext<SiteSettingsContextValue | undefined>(
  undefined
);

function loadInitialFeatures(): FeatureFlags {
  if (typeof window === 'undefined') {
    return { ...SITE_CONFIG.features };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<FeatureFlags>;
      return {
        enableCustomCursor:
          typeof parsed.enableCustomCursor === 'boolean'
            ? parsed.enableCustomCursor
            : SITE_CONFIG.features.enableCustomCursor,
      };
    }
  } catch {
    // Ignore storage errors
  }
  return { ...SITE_CONFIG.features };
}

export function SiteSettingsProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [features, setFeatures] = useState<FeatureFlags>(loadInitialFeatures);
  // Session-only strokes & ink reserve: persistent during session, reset on page reload
  const [inkStrokes, setInkStrokes] = useState<InkStroke[]>([]);
  const [remainingInk, setRemainingInk] = useState<number>(MAX_INK_CAPACITY);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isRefilling, setIsRefilling] = useState(false);
  const [holdProgress, setHoldProgress] = useState(0);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(features));
    } catch {
      // Ignore storage errors
    }
  }, [features]);

  useEffect(() => {
    if (!features.enableCustomCursor) {
      setInkStrokes([]);
      setRemainingInk(MAX_INK_CAPACITY);
      setIsDrawing(false);
      setIsRefilling(false);
      setHoldProgress(0);
    }
  }, [features.enableCustomCursor]);

  const toggleFeature = useCallback((key: FeatureFlagKey) => {
    setFeatures((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  }, []);

  const setFeature = useCallback((key: FeatureFlagKey, value: boolean) => {
    setFeatures((prev) => ({
      ...prev,
      [key]: value,
    }));
  }, []);

  const resetFeatures = useCallback(() => {
    setFeatures({ ...SITE_CONFIG.features });
  }, []);

  const addInkStroke = useCallback((stroke: InkStroke) => {
    setInkStrokes((prev) => [...prev, stroke]);
  }, []);

  const clearInkStrokes = useCallback(() => {
    setInkStrokes([]);
    setRemainingInk(MAX_INK_CAPACITY);
    setIsRefilling(false);
    setHoldProgress(0);
  }, []);

  const inkPercent = Math.max(
    0,
    Math.min(100, Math.round((remainingInk / MAX_INK_CAPACITY) * 100))
  );
  const isInkEmpty = remainingInk <= 0.5;

  return (
    <SiteSettingsContext.Provider
      value={{
        features,
        toggleFeature,
        setFeature,
        resetFeatures,
        inkStrokes,
        setInkStrokes,
        addInkStroke,
        clearInkStrokes,
        remainingInk,
        setRemainingInk,
        inkPercent,
        isInkEmpty,
        isDrawing,
        setIsDrawing,
        isRefilling,
        setIsRefilling,
        holdProgress,
        setHoldProgress,
      }}
    >
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings(): SiteSettingsContextValue {
  const ctx = useContext(SiteSettingsContext);
  if (!ctx) {
    throw new Error(
      'useSiteSettings must be used within SiteSettingsProvider'
    );
  }
  return ctx;
}
