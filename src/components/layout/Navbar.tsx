"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Menu, X } from "lucide-react";
import { useAuth } from "@/components/providers/AuthContext";
import { useLanguage } from "@/components/providers/LanguageContext";
import { pickText } from "@/lib/i18n";
import { LanguageToggle } from "./LanguageToggle";

export function Navbar() {
  const { school, user } = useAuth();
  const { lang, t } = useLanguage();
  const [open, setOpen] = useState(false);

  const navLinks = [
    { href: "#features", label: t.navFeatures },
    { href: "#comparison", label: t.navComparison },
    { href: "#implementation", label: t.navPricing },
    { href: "#team", label: t.navTeam },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-3">
          <img
            src={school.logo_url || "/images/logo.webp"}
            alt={school.name_en}
            className="h-10 w-10 rounded-xl bg-white p-0.5 object-contain shadow-sm ring-1 ring-slate-200"
          />
          <div className="leading-tight">
            <p className="text-sm font-bold tracking-tight text-slate-900">
              {pickText(lang, school.name_en, school.name_bn)}
            </p>
            <p className="text-[11px] font-medium text-brand-700">
              {t.brandShort} • {t.liveDemo}
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 md:flex">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-slate-600 transition hover:text-brand-700"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <LanguageToggle />
          <Link href={user ? "/dashboard" : "/login"} className="btn-primary py-2">
            {user ? t.navDashboard : t.navLogin}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <LanguageToggle compact />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="rounded-xl border border-slate-200 p-2 text-slate-700"
            aria-label="Toggle Menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-slate-100 bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2">
            {navLinks.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                {item.label}
              </a>
            ))}
            <Link
              href={user ? "/dashboard" : "/login"}
              onClick={() => setOpen(false)}
              className="btn-primary mt-2 w-full"
            >
              {user ? t.navDashboard : t.navLogin}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
