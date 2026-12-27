"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  CalendarCheck,
  CreditCard,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  Users,
} from "lucide-react";
import { useAuth } from "@/components/providers/AuthContext";
import { useLanguage } from "@/components/providers/LanguageContext";
import { api } from "@/lib/api";
import { formatCurrency, formatNumber, formatRelativeTime } from "@/lib/format";
import { pickText } from "@/lib/i18n";
import { DashboardOverview, TeacherItem } from "@/lib/types";
import { StatCard } from "@/components/ui/StatCard";
import { Badge } from "@/components/ui/Badge";
import { LoadingState } from "@/components/ui/EmptyState";
import { BarTrendChart, FinanceCompareBars } from "@/components/charts/SimpleCharts";

export default function PrincipalPanelPage() {
  const { school } = useAuth();
  const { lang, t } = useLanguage();
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [teachers, setTeachers] = useState<TeacherItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get<DashboardOverview>("/api/dashboard/overview"),
      api.get<TeacherItem[]>("/api/teachers"),
    ])
      .then(([ov, tch]) => {
        setOverview(ov);
        setTeachers(tch);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading || !overview) {
    return <LoadingState text={t.loading} />;
  }

  const s = overview.stats;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-brand-700">
            <ShieldCheck className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-wider">
              {t.rolePrincipal}
            </span>
          </div>
          <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
            {t.navPrincipalPanel}
          </h1>
          <p className="text-sm text-slate-500">
            {lang === "bn"
              ? "পুরো প্রতিষ্ঠানের উপস্থিতি, আয়-ব্যয়ের হিসাব ও শিক্ষকদের কার্যক্রম এক পর্দায়।"
              : "Complete school-wide monitoring: attendance, financial health, and faculty activity."}
          </p>
        </div>
        <div className="flex gap-2.5">
          <Link href="/dashboard/finance" className="btn-secondary">
            {t.navFinance}
          </Link>
          <Link href="/dashboard/admin" className="btn-primary">
            {t.navAdminPanel}
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Master KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label={t.todayAttendance}
          value={`${formatNumber(s.today_attendance_rate, lang)}%`}
          hint={`${formatNumber(s.today_present, lang)} / ${formatNumber(s.today_present + s.today_absent, lang)}`}
          icon={CalendarCheck}
          tone="emerald"
        />
        <StatCard
          label={t.totalIncome}
          value={formatCurrency(s.total_income, school.currency_symbol, lang)}
          icon={TrendingUp}
          tone="emerald"
        />
        <StatCard
          label={t.totalExpense}
          value={formatCurrency(s.total_expense, school.currency_symbol, lang)}
          icon={TrendingDown}
          tone="rose"
        />
        <StatCard
          label={t.feeDue}
          value={formatCurrency(s.total_fee_due, school.currency_symbol, lang)}
          hint={`${t.feeCollected}: ${formatCurrency(s.total_fee_collected, school.currency_symbol, lang)}`}
          icon={CreditCard}
          tone="gold"
        />
      </div>

      {/* Finance + Attendance Analytics */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="card p-6 lg:col-span-5">
          <h2 className="text-base font-bold text-slate-900">
            {lang === "bn" ? "আয় বনাম ব্যয় তুলনা" : "Income vs. Expense Snapshot"}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            {lang === "bn"
              ? `নিট স্থিতি: ${formatCurrency(s.net_balance, school.currency_symbol, lang)}`
              : `Net Balance: ${formatCurrency(s.net_balance, school.currency_symbol, lang)}`}
          </p>
          <div className="mt-6">
            <FinanceCompareBars
              income={s.total_income}
              expense={s.total_expense}
              incomeLabel={t.totalIncome}
              expenseLabel={t.totalExpense}
              formatFn={(v) => formatCurrency(v, school.currency_symbol, lang)}
            />
          </div>
          <div className="mt-6 rounded-xl bg-brand-50/70 p-4 text-xs text-brand-900">
            <span className="font-bold">
              {lang === "bn" ? "অটো-সিঙ্ক চালু:" : "Auto-Sync Active:"}
            </span>{" "}
            {lang === "bn"
              ? "প্রতিটি অনলাইন বেতন পেমেন্ট স্বয়ংক্রিয়ভাবে আয় লেজারে যুক্ত হয়।"
              : "Every automated online fee payment posts instantly into this ledger."}
          </div>
        </div>

        <div className="card p-6 lg:col-span-7">
          <h2 className="text-base font-bold text-slate-900">{t.attendanceTrend}</h2>
          <BarTrendChart
            data={overview.attendance_trend.map((item) => ({
              label: item.label,
              value: item.rate,
            }))}
          />
        </div>
      </div>

      {/* Faculty Monitoring Table & Live Logs */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="card overflow-hidden lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Users className="h-4 w-4 text-brand-600" />
              {lang === "bn" ? "শিক্ষক তালিকা ও দায়িত্ব" : "Faculty Oversight"}
            </h2>
            <Badge tone="emerald">
              {formatNumber(teachers.length, lang)} {t.totalTeachers}
            </Badge>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">{lang === "bn" ? "শিক্ষক" : "Teacher"}</th>
                  <th className="px-5 py-3">{lang === "bn" ? "বিষয়" : "Subject"}</th>
                  <th className="px-5 py-3">{lang === "bn" ? "শ্রেণি" : "Classes"}</th>
                  <th className="px-5 py-3">{lang === "bn" ? "সর্বশেষ কাজ" : "Last Activity"}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {teachers.map((tch) => (
                  <tr key={tch.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">
                        {pickText(lang, tch.full_name, tch.full_name_bn)}
                      </p>
                      <p className="text-xs text-slate-500">{tch.designation}</p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{tch.subject}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap gap-1">
                        {tch.assigned_classes.length > 0 ? (
                          tch.assigned_classes.map((c) => (
                            <Badge key={c} tone="slate">
                              {c}
                            </Badge>
                          ))
                        ) : (
                          <span className="text-xs text-slate-400">-</span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone="blue">{tch.last_activity}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card p-6 lg:col-span-5">
          <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-slate-900">
            <Activity className="h-4 w-4 text-brand-600" />
            {t.recentActivity}
          </h2>
          <div className="space-y-3">
            {overview.recent_activity.map((log) => (
              <div
                key={log.id}
                className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-900">
                    {log.teacher_name}
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {formatRelativeTime(log.created_at, lang)}
                  </span>
                </div>
                <p className="mt-1 text-xs font-semibold text-brand-700">{log.action}</p>
                <p className="mt-0.5 text-xs text-slate-600">{log.details}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
