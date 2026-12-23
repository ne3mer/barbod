"use client";

import * as React from "react";
import { type Language, type TranslationKeys, translations } from "./translations";

interface LanguageContextType {
  lang: Language;
  setLang: (lang: Language) => void;
  t: TranslationKeys;
  isHydrated: boolean;
}

const LanguageContext = React.createContext<LanguageContextType>({
  lang: "en",
  setLang: () => {},
  t: translations.en,
  isHydrated: false,
});

const langListeners = new Set<() => void>();
let clientLangOverride: Language | null = null;

function subscribeLang(listener: () => void) {
  langListeners.add(listener);
  window.addEventListener("popstate", listener);
  window.addEventListener("storage", listener);
  return () => {
    langListeners.delete(listener);
    window.removeEventListener("popstate", listener);
    window.removeEventListener("storage", listener);
  };
}

function getClientLangSnapshot(): Language {
  if (clientLangOverride) return clientLangOverride;
  const params = new URLSearchParams(window.location.search);
  const urlLang = params.get("lang");
  if (urlLang === "hu" || urlLang === "en") return urlLang;
  const saved = localStorage.getItem("barbod_lang");
  if (saved === "hu" || saved === "en") return saved;
  return "en";
}

function getServerLangSnapshot(): Language {
  return "en";
}

function subscribeHydrated() {
  return () => {};
}

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const lang = React.useSyncExternalStore(
    subscribeLang,
    getClientLangSnapshot,
    getServerLangSnapshot
  );
  const isHydrated = React.useSyncExternalStore(
    subscribeHydrated,
    () => true,
    () => false
  );

  React.useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const setLang = React.useCallback((nextLang: Language) => {
    clientLangOverride = nextLang;
    localStorage.setItem("barbod_lang", nextLang);
    document.documentElement.lang = nextLang;

    // Keep EN canonical clean and HU explicit as ?lang=hu
    const url = new URL(window.location.href);
    if (nextLang === "hu") {
      url.searchParams.set("lang", "hu");
    } else {
      url.searchParams.delete("lang");
    }
    window.history.replaceState({}, "", url.toString());

    langListeners.forEach((listener) => listener());
  }, []);

  const value = React.useMemo(
    () => ({
      lang,
      setLang,
      t: translations[lang] || translations.en,
      isHydrated,
    }),
    [lang, setLang, isHydrated]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return React.useContext(LanguageContext);
}

export function LanguageSwitcher({ className }: { className?: string }) {
  const { lang, setLang } = useLanguage();

  return (
    <div
      role="group"
      aria-label="Language selector"
      className={`inline-flex items-center rounded-full border border-border bg-background/80 p-0.5 text-xs font-medium ${
        className ?? ""
      }`}
    >
      <button
        type="button"
        onClick={() => setLang("en")}
        aria-pressed={lang === "en"}
        aria-label="Switch language to English"
        className={`rounded-full px-2.5 py-1 transition-colors ${
          lang === "en"
            ? "bg-primary text-primary-foreground font-semibold"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang("hu")}
        aria-pressed={lang === "hu"}
        aria-label="Váltás magyar nyelvre"
        className={`rounded-full px-2.5 py-1 transition-colors ${
          lang === "hu"
            ? "bg-primary text-primary-foreground font-semibold"
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        HU
      </button>
    </div>
  );
}
