"use client";

import React from "react";
import { Globe } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageContext";

export function LanguageToggle({ compact = false }: { compact?: boolean }) {
  const { lang, setLang } = useLanguage();

  return (
    <div
      className="inline-flex items-center rounded-xl border border-slate-200 bg-slate-100/80 p-0.5 text-xs font-semibold"
      role="group"
      aria-label="Language Switcher"
    >
      {!compact && <Globe className="ml-1.5 mr-1 h-3.5 w-3.5 text-slate-400" />}
      <button
        type="button"
        onClick={() => setLang("en")}
        className={`rounded-lg px-2.5 py-1 transition ${
          lang === "en"
            ? "bg-white text-brand-800 shadow-sm"
            : "text-slate-500 hover:text-slate-800"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLang("bn")}
        className={`rounded-lg px-2.5 py-1 transition ${
          lang === "bn"
            ? "bg-white text-brand-800 shadow-sm"
            : "text-slate-500 hover:text-slate-800"
        }`}
      >
        বাংলা
      </button>
    </div>
  );
}
