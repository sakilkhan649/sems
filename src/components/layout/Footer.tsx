"use client";

import React from "react";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { useAuth } from "@/components/providers/AuthContext";
import { useLanguage } from "@/components/providers/LanguageContext";
import { pickText } from "@/lib/i18n";

export function Footer() {
  const { school } = useAuth();
  const { lang, t } = useLanguage();

  return (
    <footer className="border-t border-slate-200 bg-slate-950 text-slate-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-3">
              <img
                src={school.logo_url || "/images/logo.webp"}
                alt={school.name_en}
                className="h-10 w-10 rounded-xl bg-white p-0.5 object-contain"
              />
              <div>
                <p className="text-base font-bold text-white">
                  {pickText(lang, school.name_en, school.name_bn)}
                </p>
                <p className="text-xs text-emerald-400">{t.brandFull}</p>
              </div>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">
              {pickText(lang, school.tagline_en, school.tagline_bn)}
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">
              {lang === "bn" ? "যোগাযোগ" : "Contact"}
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-400">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>{pickText(lang, school.address_en, school.address_bn)}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>01521713748 / 01853648887</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-emerald-400" />
                <span>{school.email}</span>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">
              {lang === "bn" ? "দ্রুত লিংক" : "Quick Access"}
            </h4>
            <div className="mt-4 flex flex-col gap-2 text-sm text-slate-400">
              <a href="#features" className="hover:text-emerald-400">
                {t.navFeatures}
              </a>
              <a href="#comparison" className="hover:text-emerald-400">
                {t.navComparison}
              </a>
              <a href="#implementation" className="hover:text-emerald-400">
                {t.navPricing}
              </a>
              <Link href="/login" className="hover:text-emerald-400">
                {t.navLogin}
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-800 pt-6 text-xs text-slate-500 sm:flex-row">
          <p>
            © {school.academic_year || "2026"} SEMS — Smart Education Management System.{" "}
            {lang === "bn" ? "সর্বস্বত্ব সংরক্ষিত।" : "All rights reserved."}
          </p>
          <p>
            {lang === "bn"
              ? "ডেভেলপড বাই: মোঃ সাকিল হোসাইন ও আবদুল্লাহ আল নোমান"
              : "Developed by Md: Sakil Hossion & Abdullah Al Noman"}
          </p>
        </div>
      </div>
    </footer>
  );
}
