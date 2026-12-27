"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  BookOpenCheck,
  CalendarCheck,
  CreditCard,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Settings,
  ShieldCheck,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { useAuth } from "@/components/providers/AuthContext";
import { useLanguage } from "@/components/providers/LanguageContext";
import { pickText } from "@/lib/i18n";
import { UserRole } from "@/lib/types";

interface NavItem {
  href: string;
  labelKey:
    | "navOverview"
    | "navPrincipalPanel"
    | "navAdminPanel"
    | "navTeacherPanel"
    | "navStudents"
    | "navAttendance"
    | "navExams"
    | "navFees"
    | "navFinance"
    | "navNotices"
    | "myProfile";
  icon: React.ComponentType<{ className?: string }>;
  roles: UserRole[];
}

export function Sidebar({
  mobileOpen,
  onClose,
}: {
  mobileOpen: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const { user, school, logout } = useAuth();
  const { lang, t } = useLanguage();

  const role: UserRole = user?.role || "student";

  const items: NavItem[] = [
    { href: "/dashboard", labelKey: "navOverview", icon: LayoutDashboard, roles: ["principal", "admin", "teacher", "student"] },
    { href: "/dashboard/principal", labelKey: "navPrincipalPanel", icon: ShieldCheck, roles: ["principal"] },
    { href: "/dashboard/admin", labelKey: "navAdminPanel", icon: Settings, roles: ["principal", "admin"] },
    { href: "/dashboard/teacher", labelKey: "navTeacherPanel", icon: BookOpenCheck, roles: ["principal", "teacher"] },
    {
      href: role === "student" && user?.student_id ? `/dashboard/students/${user.student_id}` : "/dashboard/students",
      labelKey: role === "student" ? "myProfile" : "navStudents",
      icon: Users,
      roles: ["principal", "admin", "teacher", "student"],
    },
    { href: "/dashboard/attendance", labelKey: "navAttendance", icon: CalendarCheck, roles: ["principal", "admin", "teacher"] },
    { href: "/dashboard/exams", labelKey: "navExams", icon: GraduationCap, roles: ["principal", "admin", "teacher", "student"] },
    { href: "/dashboard/fees", labelKey: "navFees", icon: CreditCard, roles: ["principal", "admin", "student"] },
    { href: "/dashboard/finance", labelKey: "navFinance", icon: Wallet, roles: ["principal", "admin"] },
    { href: "/dashboard/notices", labelKey: "navNotices", icon: Bell, roles: ["principal", "admin", "teacher", "student"] },
  ];

  const visibleItems = items.filter((item) => item.roles.includes(role));

  const content = (
    <div className="flex h-full flex-col bg-slate-950 text-slate-200">
      <div className="flex items-center justify-between border-b border-slate-800/80 px-5 py-4">
        <Link href="/" className="flex items-center gap-3 min-w-0">
          <img
            src={school.logo_url || "/images/logo.webp"}
            alt={school.name_en}
            className="h-9 w-9 shrink-0 rounded-xl bg-white p-0.5 object-contain"
          />
          <div className="min-w-0">
            <p className="truncate text-sm font-bold text-white">
              {pickText(lang, school.name_en, school.name_bn)}
            </p>
            <p className="truncate text-[11px] font-medium text-emerald-400">
              {t.brandShort} Portal
            </p>
          </div>
        </Link>
        <button
          onClick={onClose}
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href + item.labelKey}
              href={item.href}
              onClick={onClose}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                isActive
                  ? "bg-brand-600 text-white shadow-sm"
                  : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
              }`}
            >
              <Icon className={`h-4 w-4 shrink-0 ${isActive ? "text-white" : "text-slate-400"}`} />
              <span className="truncate">{t[item.labelKey]}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-slate-800/80 p-3">
        <button
          type="button"
          onClick={logout}
          className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-rose-500/15 hover:text-rose-300"
        >
          <LogOut className="h-4 w-4" />
          <span>{t.logout}</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      <aside className="no-print hidden w-64 shrink-0 lg:block">{content}</aside>
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />
          <aside className="relative z-10 w-64 max-w-[80vw]">{content}</aside>
        </div>
      )}
    </>
  );
}
