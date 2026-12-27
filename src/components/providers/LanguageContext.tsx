"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { DICTIONARIES, Dictionary } from "@/lib/i18n";
import { Lang } from "@/lib/types";

interface LanguageContextValue {
  lang: Lang;
  setLang: (next: Lang) => void;
  toggleLang: () => void;
  t: Dictionary;
}

const STORAGE_KEY = "sems_lang";

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  // English is the default language as requested; users can switch to Bangla anytime.
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === "bn" || saved === "en") {
        setLangState(saved);
        document.documentElement.lang = saved;
      } else {
        document.documentElement.lang = "en";
      }
    } catch {
      document.documentElement.lang = "en";
    }
  }, []);

  const setLang = (next: Lang) => {
    setLangState(next);
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore
      }
      document.documentElement.lang = next;
    }
  };

  const toggleLang = () => setLang(lang === "en" ? "bn" : "en");

  return (
    <LanguageContext.Provider
      value={{ lang, setLang, toggleLang, t: DICTIONARIES[lang] }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return ctx;
}
