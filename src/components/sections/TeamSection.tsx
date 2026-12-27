"use client";

import React from "react";
import { Phone } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageContext";
import { pickText } from "@/lib/i18n";

export function TeamSection() {
  const { lang, t } = useLanguage();

  const team = [
    {
      nameEn: "Md: Sakil Hossion",
      nameBn: "মোঃ সাকিল হোসাইন",
      collegeEn: "Northern University Bangladesh",
      collegeBn: "নর্দার্ন ইউনিভার্সিটি বাংলাদেশ",
      phone: "01521713748",
      initials: "SH",
    },
    {
      nameEn: "Abdullah Al Noman",
      nameBn: "আবদুল্লাহ আল নোমান",
      collegeEn: "Bhawal Badre Alam Govt. College, Gazipur",
      collegeBn: "ভাওয়াল বদরে আলম সরকারি কলেজ, গাজীপুর",
      phone: "01853648887",
      initials: "AN",
    },
  ];

  return (
    <section
      id="team"
      className="border-t border-slate-200/70 bg-white py-16 sm:py-20"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-slate-700">
            {t.teamTag}
          </span>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {t.teamTitle}
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6">
          {team.map((member) => (
            <div
              key={member.phone}
              className="card flex items-start gap-4 p-5 transition hover:border-brand-200 sm:p-6"
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-800 text-base font-extrabold text-white shadow-sm sm:h-14 sm:w-14 sm:text-lg">
                {member.initials}
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-bold text-slate-900 sm:text-lg">
                  {pickText(lang, member.nameEn, member.nameBn)}
                </h3>
                <p className="text-xs font-semibold text-brand-700">
                  {t.cofounderRole}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {pickText(lang, member.collegeEn, member.collegeBn)}
                </p>
                <a
                  href={`tel:${member.phone}`}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 transition hover:bg-brand-50 hover:text-brand-800"
                >
                  <Phone className="h-3.5 w-3.5" />
                  {member.phone}
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
