"use client";

import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  DEFAULT_LOCALE,
  LOCALE_STORAGE_KEY,
  dictionaries,
  type Dictionary,
  type Locale,
} from "./dictionaries";

const CHANGE_EVENT = "portfolio-locale-change";

function isLocale(value: unknown): value is Locale {
  return value === "en" || value === "vi";
}

// Fallback when localStorage is blocked (strict privacy settings, sandboxed
// iframes): the choice still applies for this page view, it just won't persist.
let memoryLocale: Locale | null = null;

function readLocale(): Locale {
  try {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (isLocale(stored)) return stored;
  } catch {
    /* storage unavailable */
  }
  return memoryLocale ?? DEFAULT_LOCALE;
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

type LanguageContextValue = {
  locale: Locale;
  t: Dictionary;
  setLocale: (locale: Locale) => void;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  // Server render and hydration use English; the stored choice applies right after.
  const locale = useSyncExternalStore(subscribe, readLocale, () => DEFAULT_LOCALE);

  const setLocale = useCallback((next: Locale) => {
    memoryLocale = next;
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      /* storage unavailable — memoryLocale keeps the choice for this visit */
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  // Re-apply what the inline boot script set on <html>: in development React's
  // Strict Mode remount resets <html> to its JSX attributes and drops them.
  // Runs before paint; a no-op in production. The tab title stays as set by
  // Next metadata (same text works for both languages).
  useLayoutEffect(() => {
    document.documentElement.classList.add("js");
    document.documentElement.lang = locale;
  }, [locale]);

  const value = useMemo(
    () => ({ locale, t: dictionaries[locale], setLocale }),
    [locale, setLocale]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage must be used inside <LanguageProvider>");
  return ctx;
}
