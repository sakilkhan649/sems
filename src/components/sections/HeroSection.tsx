"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  LayoutDashboard,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/components/providers/AuthContext";
import { useLanguage } from "@/components/providers/LanguageContext";
import { formatNumber } from "@/lib/format";
import { pickText } from "@/lib/i18n";

export interface PublicStats {
  total_students: number;
  total_teachers: number;
  total_classes: number;
  attendance_rate: number;
}

export function HeroSection({ stats }: { stats: PublicStats }) {
  const { school } = useAuth();
  const { lang, t } = useLanguage();

  return (
    <section className="relative overflow-hidden border-b border-slate-200/70 bg-slate-950 text-white">
      {/* Real Campus Photo Background */}
      <img
        src="/images/campus.jpg"
        alt={school.name_en}
        className="absolute inset-0 h-full w-full object-cover object-center opacity-40"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-slate-950/92 via-emerald-950/82 to-slate-950/75" />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-24">
        {/* Left Copy */}
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-100 backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-amber-300" />
            <span>{t.proposalBadge}</span>
          </div>

          <div className="mt-5 flex items-center gap-3">
            <img
              src="/images/logo.webp"
              alt={school.name_en}
              className="h-12 w-12 rounded-xl bg-white/95 p-1 object-contain shadow-md sm:h-14 sm:w-14"
            />
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                {t.heroSubtitle}
              </p>
              <p className="text-sm font-bold text-white sm:text-base">
                {pickText(lang, school.name_en, school.name_bn)}
              </p>
            </div>
          </div>

          <h1 className="mt-5 text-3xl font-extrabold leading-[1.15] tracking-tight text-white sm:text-4xl lg:text-5xl">
            {t.heroTitle}{" "}
            <span className="text-emerald-300">
              {pickText(lang, school.name_en, school.name_bn)}
            </span>
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-slate-200 sm:text-base lg:text-lg">
            {t.heroDesc}
          </p>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Link
              href="/login"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-slate-950 shadow-lg transition hover:bg-emerald-400"
            >
              <LayoutDashboard className="h-4 w-4" />
              {t.heroPrimaryCta}
              <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#features"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
            >
              {t.heroSecondaryCta}
            </a>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-emerald-100/90">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              bKash / Nagad / Rocket / Card
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              NCTB Auto GPA 5.00
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
              English &amp; বাংলা
            </span>
          </div>
        </div>

        {/* Right Live Portal Card */}
        <div className="lg:col-span-5">
          <div className="rounded-3xl border border-white/15 bg-white/95 p-5 text-slate-900 shadow-elevated backdrop-blur-md sm:p-6">
            <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src="/images/logo.webp"
                  alt={school.name_en}
                  className="h-11 w-11 shrink-0 rounded-xl bg-slate-50 p-0.5 object-contain ring-1 ring-slate-200"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-slate-900">
                    {pickText(lang, school.name_en, school.name_bn)}
                  </p>
                  <p className="text-xs text-slate-500">EIIN: {school.eiin}</p>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
                ● LIVE
              </span>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-brand-50/80 p-3.5 sm:p-4">
                <p className="text-[11px] font-semibold text-brand-700 sm:text-xs">
                  {t.statsStudents}
                </p>
                <p className="mt-1 text-xl font-extrabold text-brand-950 sm:text-2xl">
                  {formatNumber(stats.total_students, lang)}
                </p>
              </div>
              <div className="rounded-2xl bg-amber-50/80 p-3.5 sm:p-4">
                <p className="text-[11px] font-semibold text-amber-700 sm:text-xs">
                  {t.statsTeachers}
                </p>
                <p className="mt-1 text-xl font-extrabold text-amber-950 sm:text-2xl">
                  {formatNumber(stats.total_teachers, lang)}
                </p>
              </div>
              <div className="rounded-2xl bg-sky-50/80 p-3.5 sm:p-4">
                <p className="text-[11px] font-semibold text-sky-700 sm:text-xs">
                  {t.statsAttendance}
                </p>
                <p className="mt-1 text-xl font-extrabold text-sky-950 sm:text-2xl">
                  {formatNumber(stats.attendance_rate, lang)}%
                </p>
              </div>
              <div className="rounded-2xl bg-slate-100 p-3.5 sm:p-4">
                <p className="text-[11px] font-semibold text-slate-600 sm:text-xs">
                  {t.statsClasses}
                </p>
                <p className="mt-1 text-xl font-extrabold text-slate-900 sm:text-2xl">
                  {formatNumber(stats.total_classes, lang)}
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50 p-3.5 sm:p-4">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                {t.quickDemoTitle}
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {[
                  { role: "principal", label: t.rolePrincipal },
                  { role: "admin", label: t.roleAdmin },
                  { role: "teacher", label: t.roleTeacher },
                  { role: "student", label: t.roleStudent },
                ].map((r) => (
                  <Link
                    key={r.role}
                    href={`/login?demo=${r.role}`}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-800"
                  >
                    <span className="truncate">{r.label}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
