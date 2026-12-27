"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Award, Headphones, Layers } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageContext";

export function ImplementationSection() {
  const { t } = useLanguage();

  return (
    <section
      id="implementation"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
    >
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-700">
          {t.pricingTag}
        </span>
        <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          {t.pricingTitle}
        </h2>
        <p className="mt-3 text-sm text-slate-600 sm:text-base">{t.pricingDesc}</p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-5 sm:mt-12 md:grid-cols-3 md:gap-6">
        {[
          { icon: Layers, title: t.p1Title, desc: t.p1Desc },
          { icon: Award, title: t.p2Title, desc: t.p2Desc },
          { icon: Headphones, title: t.p3Title, desc: t.p3Desc },
        ].map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={idx} className="card p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-lg font-bold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-10 flex flex-col items-start justify-between gap-6 rounded-3xl bg-gradient-to-r from-brand-800 via-brand-700 to-emerald-600 p-6 text-white shadow-elevated sm:flex-row sm:items-center sm:p-8">
        <div>
          <h3 className="text-xl font-extrabold sm:text-2xl">{t.pCtaTitle}</h3>
          <p className="mt-1.5 max-w-xl text-sm text-emerald-50">{t.pCtaDesc}</p>
        </div>
        <Link
          href="/login"
          className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold text-brand-900 shadow-sm transition hover:bg-emerald-50 sm:w-auto"
        >
          {t.heroPrimaryCta}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
