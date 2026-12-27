"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bell,
  BookOpenCheck,
  CalendarCheck,
  CreditCard,
  GraduationCap,
  Users,
  Wallet,
} from "lucide-react";
import { useAuth } from "@/components/providers/AuthContext";
import { useLanguage } from "@/components/providers/LanguageContext";
import { api } from "@/lib/api";
import { formatCurrency, formatNumber, formatRelativeTime } from "@/lib/format";
import { pickText } from "@/lib/i18n";
import { DashboardOverview } from "@/lib/types";
import { StatCard } from "@/components/ui/StatCard";
import { Badge } from "@/components/ui/Badge";
import { LoadingState } from "@/components/ui/EmptyState";
import { BarTrendChart, HorizontalDistributionChart } from "@/components/charts/SimpleCharts";

export default function DashboardPage() {
  const { user, school } = useAuth();
  const { lang, t } = useLanguage();
  const [data, setData] = useState<DashboardOverview | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get<DashboardOverview>("/api/dashboard/overview")
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading || !data) {
    return <LoadingState text={t.loading} />;
  }

  const isStudent = user?.role === "student";
  const s = data.stats;

  return (
    <div className="space-y-6">
      {/* Greeting Banner */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-r from-brand-900 via-brand-800 to-emerald-700 p-6 text-white shadow-card sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-200">
            {pickText(lang, school.name_en, school.name_bn)}
          </p>
          <h1 className="mt-1 text-2xl font-extrabold">
            {lang === "bn" ? "স্বাগতম," : "Welcome,"}{" "}
            {pickText(lang, user?.full_name, user?.full_name_bn)}
          </h1>
          <p className="mt-1 text-sm text-emerald-100/90">
            {isStudent
              ? lang === "bn"
                ? "আপনার উপস্থিতি, পরীক্ষার ফলাফল এবং অনলাইন বেতন পরিশোধ এক নজরে দেখুন।"
                : "Track your attendance, exam report cards, and online tuition payments."
              : lang === "bn"
              ? "প্রতিষ্ঠানের দৈনিক কার্যক্রম ও পরিসংখ্যানের সার্বিক চিত্র।"
              : "Live overview of your institution's daily operations and analytics."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {isStudent && data.student_summary ? (
            <>
              <Link
                href={`/dashboard/students/${data.student_summary.student_id}`}
                className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-brand-900 hover:bg-emerald-50"
              >
                {t.myProfile}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/dashboard/fees"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-bold text-white hover:bg-white/20"
              >
                <CreditCard className="h-3.5 w-3.5" />
                {t.payNow}
              </Link>
            </>
          ) : (
            <Link
              href="/dashboard/attendance"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-bold text-brand-900 hover:bg-emerald-50"
            >
              <CalendarCheck className="h-3.5 w-3.5" />
              {t.navAttendance}
            </Link>
          )}
        </div>
      </div>

      {/* KPI Row */}
      {isStudent && data.student_summary ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label={lang === "bn" ? "আমার উপস্থিতি" : "My Attendance"}
            value={`${formatNumber(data.student_summary.attendance_rate, lang)}%`}
            hint={data.student_summary.student_code}
            icon={CalendarCheck}
            tone="emerald"
          />
          <StatCard
            label={lang === "bn" ? "গড় GPA" : "Average GPA"}
            value={formatNumber(data.student_summary.average_gpa, lang)}
            hint="Scale: 5.00"
            icon={GraduationCap}
            tone="blue"
          />
          <StatCard
            label={t.feeDue}
            value={formatCurrency(data.student_summary.due_amount, school.currency_symbol, lang)}
            hint={data.student_summary.due_amount > 0 ? t.unpaid : t.paid}
            icon={CreditCard}
            tone={data.student_summary.due_amount > 0 ? "rose" : "emerald"}
          />
          <StatCard
            label={lang === "bn" ? "একাডেমিক অবস্থা" : "Academic Status"}
            value={data.student_summary.academic_status}
            icon={BookOpenCheck}
            tone="gold"
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label={t.totalStudents}
            value={formatNumber(s.total_students, lang)}
            hint={`${formatNumber(s.total_classes, lang)} ${t.totalClasses}`}
            icon={Users}
            tone="emerald"
          />
          <StatCard
            label={t.todayAttendance}
            value={`${formatNumber(s.today_attendance_rate, lang)}%`}
            hint={`${formatNumber(s.today_present, lang)} ${t.present} • ${formatNumber(s.today_absent, lang)} ${t.absent}`}
            icon={CalendarCheck}
            tone="blue"
          />
          <StatCard
            label={t.feeCollected}
            value={formatCurrency(s.total_fee_collected, school.currency_symbol, lang)}
            hint={`${t.feeDue}: ${formatCurrency(s.total_fee_due, school.currency_symbol, lang)}`}
            icon={CreditCard}
            tone="gold"
          />
          <StatCard
            label={t.netBalance}
            value={formatCurrency(s.net_balance, school.currency_symbol, lang)}
            hint={`${t.totalIncome}: ${formatCurrency(s.total_income, school.currency_symbol, lang)}`}
            icon={Wallet}
            tone="emerald"
          />
        </div>
      )}

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="card p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">{t.attendanceTrend}</h2>
            <Badge tone="emerald">{formatNumber(s.today_attendance_rate, lang)}%</Badge>
          </div>
          <BarTrendChart
            data={data.attendance_trend.map((item) => ({
              label: item.label,
              value: item.rate,
              sublabel: `${item.present}/${item.present + item.absent}`,
            }))}
            maxValue={100}
            unit="%"
          />
        </div>

        <div className="card p-6 lg:col-span-5">
          <h2 className="mb-5 text-base font-bold text-slate-900">{t.classDistribution}</h2>
          <HorizontalDistributionChart
            items={data.class_distribution.map((c) => ({
              label: `${pickText(lang, c.name_en, c.name_bn)} (${c.section})`,
              value: c.students,
            }))}
          />
        </div>
      </div>

      {/* Activity & Notices */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {!isStudent && (
          <div className="card p-6 lg:col-span-7">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900">{t.recentActivity}</h2>
              <Link
                href="/dashboard/teacher"
                className="text-xs font-semibold text-brand-700 hover:underline"
              >
                {t.navTeacherPanel} →
              </Link>
            </div>
            <div className="divide-y divide-slate-100">
              {data.recent_activity.map((log) => (
                <div key={log.id} className="flex items-start justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {log.teacher_name}{" "}
                      <Badge tone="blue" className="ml-1.5">
                        {log.action}
                      </Badge>
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">{log.details}</p>
                  </div>
                  <span className="shrink-0 text-[11px] font-medium text-slate-400">
                    {formatRelativeTime(log.created_at, lang)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className={`card p-6 ${isStudent ? "lg:col-span-12" : "lg:col-span-5"}`}>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <Bell className="h-4 w-4 text-brand-600" />
              {t.recentNotices}
            </h2>
            <Link
              href="/dashboard/notices"
              className="text-xs font-semibold text-brand-700 hover:underline"
            >
              {t.all} →
            </Link>
          </div>
          <div className="space-y-3">
            {data.recent_notices.map((n) => (
              <Link
                key={n.id}
                href="/dashboard/notices"
                className="block rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 transition hover:border-brand-200 hover:bg-brand-50/30"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {pickText(lang, n.title_en, n.title_bn)}
                  </p>
                  <Badge
                    tone={
                      n.priority === "urgent"
                        ? "rose"
                        : n.priority === "important"
                        ? "amber"
                        : "slate"
                    }
                  >
                    {n.priority}
                  </Badge>
                </div>
                <p className="mt-1 text-[11px] text-slate-500">
                  {formatRelativeTime(n.published_at, lang)}
                </p>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
