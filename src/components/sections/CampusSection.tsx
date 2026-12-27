"use client";

import React from "react";
import { Award, Building2, ShieldCheck, Users } from "lucide-react";
import { useAuth } from "@/components/providers/AuthContext";
import { useLanguage } from "@/components/providers/LanguageContext";
import { pickText } from "@/lib/i18n";

export function CampusSection() {
  const { school } = useAuth();
  const { lang } = useLanguage();

  const highlights = [
    {
      icon: Award,
      title: lang === "bn" ? "শিক্ষা" : "Education",
      desc: lang === "bn" ? "আধুনিক ও নৈতিক মানসম্পন্ন পাঠদান" : "Modern & value-based learning",
    },
    {
      icon: ShieldCheck,
      title: lang === "bn" ? "সংযম" : "Restraint",
      desc: lang === "bn" ? "সুশৃঙ্খল ও নিরাপদ ক্যাম্পাস পরিবেশ" : "Safe & focused campus culture",
    },
    {
      icon: Users,
      title: lang === "bn" ? "শৃঙ্খলা" : "Discipline",
      desc: lang === "bn" ? "ডিজিটাল হাজিরা ও সার্বক্ষণিক মনিটরিং" : "Digital attendance & oversight",
    },
  ];

  return (
    <section className="border-b border-slate-200/70 bg-white py-14 sm:py-20">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-100 shadow-card">
            <img
              src="/images/campus.jpg"
              alt={pickText(lang, school.name_en, school.name_bn)}
              className="aspect-[16/10] w-full object-cover object-center transition duration-500 hover:scale-[1.02]"
            />
          </div>
        </div>

        <div className="lg:col-span-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-700">
            <Building2 className="h-3.5 w-3.5" />
            {lang === "bn" ? "আমাদের ক্যাম্পাস" : "Our Campus"}
          </span>

          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {pickText(lang, school.name_en, school.name_bn)}
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
            {lang === "bn"
              ? "সুবিশাল খেলার মাঠ, আধুনিক একাডেমিক ভবন ও সম্পূর্ণ ডিজিটাল ব্যবস্থাপনায় পরিচালিত একটি আদর্শ শিক্ষা প্রতিষ্ঠান।"
              : "A spacious campus with modern academic buildings and a fully automated smart management portal built for transparency and excellence."}
          </p>

          <div className="mt-6 space-y-3">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 rounded-2xl border border-slate-100 bg-slate-50/80 p-3.5"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-brand-700 shadow-sm ring-1 ring-slate-200/70">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-900">{item.title}</p>
                    <p className="text-xs text-slate-600">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
