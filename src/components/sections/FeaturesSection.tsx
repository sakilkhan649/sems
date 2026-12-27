"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CreditCard,
  GraduationCap,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageContext";

export function FeaturesSection() {
  const { lang, t } = useLanguage();

  const features = [
    {
      icon: Users,
      title: t.f1Title,
      desc: t.f1Desc,
      accent: "bg-emerald-50 text-emerald-700 ring-emerald-200/70",
    },
    {
      icon: CreditCard,
      title: t.f2Title,
      desc: t.f2Desc,
      accent: "bg-amber-50 text-amber-700 ring-amber-200/70",
    },
    {
      icon: UserCheck,
      title: t.f3Title,
      desc: t.f3Desc,
      accent: "bg-sky-50 text-sky-700 ring-sky-200/70",
    },
    {
      icon: ShieldCheck,
      title: t.f4Title,
      desc: t.f4Desc,
      accent: "bg-indigo-50 text-indigo-700 ring-indigo-200/70",
    },
    {
      icon: Settings,
      title: t.f5Title,
      desc: t.f5Desc,
      accent: "bg-purple-50 text-purple-700 ring-purple-200/70",
    },
  ];

  return (
    <section
      id="features"
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8"
    >
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-700">
          {t.featuresTag}
        </span>
        <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          {t.featuresTitle}
        </h2>
        <p className="mt-3 text-sm text-slate-600 sm:text-base">{t.featuresDesc}</p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-5 sm:mt-12 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
        {features.map((f, idx) => {
          const Icon = f.icon;
          return (
            <div
              key={idx}
              className="card group p-6 transition hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-card"
            >
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-2xl ring-1 ${f.accent}`}
              >
                <Icon className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-slate-900">{f.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.desc}</p>
            </div>
          );
        })}

        <div className="flex flex-col justify-between rounded-2xl bg-gradient-to-br from-brand-800 to-brand-950 p-6 text-white shadow-card">
          <div>
            <GraduationCap className="h-10 w-10 text-gold-400" />
            <h3 className="mt-4 text-xl font-bold">
              {lang === "bn"
                ? "যেকোনো প্রতিষ্ঠানের জন্য কাস্টমাইজেবল"
                : "White-Label Ready for Any Institution"}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-emerald-100/90">
              {lang === "bn"
                ? "নো-কোড অ্যাডমিন প্যানেল থেকে মুহূর্তেই প্রতিষ্ঠানের নাম, লোগো, ঠিকানা ও বেতনের কাঠামো পরিবর্তন করুন।"
                : "Instantly swap institution name, logo, address, EIIN, and fee structures right from the No-Code Admin Panel."}
            </p>
          </div>
          <Link
            href="/login?demo=admin"
            className="mt-6 inline-flex w-fit items-center gap-2 rounded-xl bg-white px-4 py-2 text-xs font-bold text-brand-900 transition hover:bg-emerald-50"
          >
            {lang === "bn" ? "অ্যাডমিন প্যানেল দেখুন" : "Try Admin Panel"}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
