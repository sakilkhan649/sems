"use client";

import React from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageContext";

export function ComparisonSection() {
  const { t } = useLanguage();

  const comparisons = [
    { oldText: t.c1Old, newText: t.c1New },
    { oldText: t.c2Old, newText: t.c2New },
    { oldText: t.c3Old, newText: t.c3New },
  ];

  return (
    <section
      id="comparison"
      className="border-y border-slate-200/70 bg-white py-16 sm:py-20"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-700">
            {t.compTag}
          </span>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {t.compTitle}
          </h2>
        </div>

        <div className="mt-10 overflow-hidden rounded-2xl border border-slate-200 shadow-soft">
          <div className="grid grid-cols-1 bg-slate-900 text-sm font-bold text-white sm:grid-cols-2">
            <div className="px-5 py-4 text-rose-200 sm:px-6">{t.compTraditional}</div>
            <div className="border-t border-slate-800 px-5 py-4 text-emerald-300 sm:border-l sm:border-t-0 sm:px-6">
              {t.compSmart}
            </div>
          </div>
          {comparisons.map((row, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 border-t border-slate-200 bg-white sm:grid-cols-2"
            >
              <div className="flex items-start gap-3 px-5 py-4 text-sm text-slate-600 sm:px-6 sm:py-5">
                <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-500" />
                <span>{row.oldText}</span>
              </div>
              <div className="flex items-start gap-3 border-t border-slate-100 bg-brand-50/35 px-5 py-4 text-sm font-medium text-slate-800 sm:border-l sm:border-t-0 sm:px-6 sm:py-5">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                <span>{row.newText}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
