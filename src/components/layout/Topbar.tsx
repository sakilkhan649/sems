"use client";

import React from "react";
import { Menu } from "lucide-react";
import { useAuth } from "@/components/providers/AuthContext";
import { useLanguage } from "@/components/providers/LanguageContext";
import { pickText } from "@/lib/i18n";
import { LanguageToggle } from "./LanguageToggle";
import { Badge } from "@/components/ui/Badge";

export function Topbar({ onOpenMenu }: { onOpenMenu: () => void }) {
  const { user, school } = useAuth();
  const { lang, t } = useLanguage();

  const roleLabel =
    user?.role === "principal"
      ? t.rolePrincipal
      : user?.role === "admin"
      ? t.roleAdmin
      : user?.role === "teacher"
      ? t.roleTeacher
      : t.roleStudent;

  const initials = (user?.full_name || "U")
    .split(" ")
    .slice(0, 2)
    .map((p) => p[0])
    .join("")
    .toUpperCase();

  return (
    <header className="no-print sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMenu}
          className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-slate-900">
            {pickText(lang, school.name_en, school.name_bn)}
          </p>
          <p className="hidden truncate text-xs text-slate-500 sm:block">
            {lang === "bn" ? "শিক্ষাবর্ষ" : "Academic Year"}:{" "}
            {school.academic_year} • EIIN: {school.eiin}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <LanguageToggle />
        <div className="flex items-center gap-2.5 border-l border-slate-200 pl-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-700 text-xs font-bold text-white">
            {initials}
          </div>
          <div className="hidden text-left sm:block">
            <p className="max-w-[150px] truncate text-xs font-bold text-slate-900">
              {pickText(lang, user?.full_name, user?.full_name_bn)}
            </p>
            <Badge tone="emerald" className="mt-0.5 px-2 py-0 text-[10px]">
              {roleLabel}
            </Badge>
          </div>
        </div>
      </div>
    </header>
  );
}
