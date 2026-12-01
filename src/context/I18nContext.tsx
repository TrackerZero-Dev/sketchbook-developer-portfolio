import React, { createContext, useContext, useEffect } from 'react';
import enLocale from '../data/locales/en.json';
import type {
  LocaleCode,
  LocaleDictionary,
  LocalizedString,
  LocalizedStringArray,
  TextDirection,
} from '../types/portfolio.types';

const ENGLISH_DICTIONARY = enLocale as LocaleDictionary;

interface I18nContextValue {
  locale: LocaleCode;
  dir: TextDirection;
  isRtl: boolean;
  t: LocaleDictionary;
  setLocale: (code: LocaleCode) => void;
  availableLocales: Array<{
    code: LocaleCode;
    languageName: string;
    shortCode: string;
    dir: TextDirection;
  }>;
  pickLocalized: (value: LocalizedString) => string;
  pickLocalizedArray: (value: LocalizedStringArray) => string[];
}

const I18nContext = createContext<I18nContextValue | undefined>(undefined);

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const locale: LocaleCode = 'en';
  const dictionary = ENGLISH_DICTIONARY;

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('lang', 'en');
    root.setAttribute('dir', dictionary.dir);
  }, [dictionary.dir]);

  const setLocale = (_code: LocaleCode) => {
    // English-only mode
  };

  const pickLocalized = (value: LocalizedString): string => {
    return value.en;
  };

  const pickLocalizedArray = (value: LocalizedStringArray): string[] => {
    return value.en;
  };

  const availableLocales = [
    {
      code: 'en' as LocaleCode,
      languageName: dictionary.languageName,
      shortCode: dictionary.shortCode,
      dir: dictionary.dir,
    },
  ];

  return (
    <I18nContext.Provider
      value={{
        locale,
        dir: dictionary.dir,
        isRtl: false,
        t: dictionary,
        setLocale,
        availableLocales,
        pickLocalized,
        pickLocalizedArray,
      }}
    >
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n must be used within I18nProvider');
  }
  return ctx;
}
