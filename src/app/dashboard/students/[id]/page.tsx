"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  ArrowLeft,
  CalendarCheck,
  CreditCard,
  GraduationCap,
  Phone,
  Printer,
  Star,
} from "lucide-react";
import { useAuth } from "@/components/providers/AuthContext";
import { useLanguage } from "@/components/providers/LanguageContext";
import { api } from "@/lib/api";
import { formatCurrency, formatDate, getGradeBadgeTone } from "@/lib/format";
import { pickText } from "@/lib/i18n";
import { FeeInvoice, StudentProfile } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { LoadingState } from "@/components/ui/EmptyState";
import { PrintReceipt } from "@/components/ui/PrintReceipt";

export default function StudentProfilePage() {
  const params = useParams();
  const studentId = params?.id as string;
  const { school, user } = useAuth();
  const { lang, t } = useLanguage();

  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [receiptInvoice, setReceiptInvoice] = useState<FeeInvoice | null>(null);

  useEffect(() => {
    if (!studentId) return;
    api
      .get<StudentProfile>(`/api/students/${studentId}`)
      .then(setProfile)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [studentId]);

  if (loading) return <LoadingState text={t.loading} />;
  if (!profile) {
    return (
      <div className="card p-8 text-center">
        <p className="text-sm font-semibold text-slate-700">Student profile not found.</p>
        <Link href="/dashboard" className="btn-secondary mt-4">
          {t.navOverview}
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link
          href={user?.role === "student" ? "/dashboard" : "/dashboard/students"}
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-brand-700"
        >
          <ArrowLeft className="h-4 w-4" />
          {user?.role === "student" ? t.navOverview : t.navStudents}
        </Link>
        <button onClick={() => window.print()} className="btn-secondary py-2">
          <Printer className="h-4 w-4" />
          {t.printReceipt}
        </button>
      </div>

      {/* Header Profile Card */}
      <div className="card p-6">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-brand-800 text-2xl font-extrabold text-white shadow-sm">
              {profile.full_name.slice(0, 1)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold text-slate-900">
                  {pickText(lang, profile.full_name, profile.full_name_bn)}
                </h1>
                <Badge
                  tone={
                    profile.academic_status === "Excellent"
                      ? "emerald"
                      : profile.academic_status === "Needs Attention"
                      ? "amber"
                      : "blue"
                  }
                >
                  {profile.academic_status}
                </Badge>
              </div>
              <p className="mt-1 text-sm text-slate-600">
                {pickText(lang, profile.class_name_en, profile.class_name_bn)} (Section{" "}
                {profile.section}) • Roll #{profile.roll_number} •{" "}
                <span className="font-mono text-xs">{profile.student_code}</span>
              </p>
              <p className="mt-1 flex items-center gap-2 text-xs text-slate-500">
                <Phone className="h-3.5 w-3.5" />
                {profile.guardian_name} ({profile.guardian_phone})
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-emerald-50 px-4 py-3">
              <p className="text-[11px] font-semibold uppercase text-emerald-700">
                Attendance
              </p>
              <p className="mt-0.5 text-xl font-extrabold text-emerald-900">
                {profile.attendance_rate}%
              </p>
            </div>
            <div className="rounded-xl bg-sky-50 px-4 py-3">
              <p className="text-[11px] font-semibold uppercase text-sky-700">Present</p>
              <p className="mt-0.5 text-xl font-extrabold text-sky-900">
                {profile.attendance_summary.present}
              </p>
            </div>
            <div className="rounded-xl bg-rose-50 px-4 py-3">
              <p className="text-[11px] font-semibold uppercase text-rose-700">Due</p>
              <p className="mt-0.5 text-xl font-extrabold text-rose-900">
                {formatCurrency(profile.due_amount, school.currency_symbol, lang)}
              </p>
            </div>
          </div>
        </div>
        {profile.progress_note && (
          <div className="mt-5 rounded-xl border border-brand-100 bg-brand-50/50 px-4 py-3 text-sm text-brand-900">
            <span className="font-bold">
              {lang === "bn" ? "সর্বশেষ মন্তব্য:" : "Latest Academic Note:"}
            </span>{" "}
            {profile.progress_note}
          </div>
        )}
      </div>

      {/* Exam Results */}
      <div className="card p-6">
        <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <GraduationCap className="h-5 w-5 text-brand-700" />
          {lang === "bn" ? "পরীক্ষার ফলাফল ও রিপোর্ট কার্ড" : "Exam Results & Report Cards"}
        </h2>
        {profile.exam_reports.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500">No published exam results yet.</p>
        ) : (
          <div className="mt-4 space-y-6">
            {profile.exam_reports.map((rep) => (
              <div
                key={rep.exam_id}
                className="overflow-hidden rounded-2xl border border-slate-200"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 px-5 py-3">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {pickText(lang, rep.exam_name_en, rep.exam_name_bn)}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {rep.term} • {formatDate(rep.exam_date, lang)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-slate-600">
                      Avg: {rep.average_marks}%
                    </span>
                    <Badge tone={rep.gpa >= 4 ? "emerald" : rep.gpa > 0 ? "blue" : "rose"}>
                      GPA {rep.gpa.toFixed(2)}
                    </Badge>
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="border-t border-slate-100 text-left text-xs uppercase text-slate-500">
                      <tr>
                        <th className="px-5 py-2.5">Subject</th>
                        <th className="px-5 py-2.5">Marks</th>
                        <th className="px-5 py-2.5">Grade</th>
                        <th className="px-5 py-2.5">GPA</th>
                        <th className="px-5 py-2.5">Remarks</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {rep.subjects.map((sub) => (
                        <tr key={sub.id}>
                          <td className="px-5 py-2.5 font-medium text-slate-800">
                            {sub.subject}
                          </td>
                          <td className="px-5 py-2.5 text-slate-700">
                            {sub.marks_obtained} / {sub.total_marks}
                          </td>
                          <td className="px-5 py-2.5">
                            <Badge tone={getGradeBadgeTone(sub.grade)}>{sub.grade}</Badge>
                          </td>
                          <td className="px-5 py-2.5 font-semibold text-slate-800">
                            {sub.gpa.toFixed(2)}
                          </td>
                          <td className="px-5 py-2.5 text-xs text-slate-500">
                            {sub.remarks || "-"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Attendance + Fee History + Teacher Notes */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="card p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
              <CreditCard className="h-4 w-4 text-brand-700" />
              {lang === "bn" ? "বেতন ও রসিদ ইতিহাস" : "Fee & Payment History"}
            </h2>
            <Link href="/dashboard/fees" className="text-xs font-semibold text-brand-700 hover:underline">
              {t.navFees} →
            </Link>
          </div>
          <div className="mt-4 space-y-2.5">
            {profile.invoices.map((inv) => (
              <div
                key={inv.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {pickText(lang, inv.title_en, inv.title_bn)}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatCurrency(inv.amount, school.currency_symbol, lang)} • Due{" "}
                    {formatDate(inv.due_date, lang)}
                  </p>
                </div>
                {inv.status === "paid" ? (
                  <button
                    onClick={() =>
                      setReceiptInvoice({
                        ...inv,
                        student_name: profile.full_name,
                        student_name_bn: profile.full_name_bn || "",
                        student_code: profile.student_code,
                        class_name_en: profile.class_name_en,
                        class_name_bn: profile.class_name_bn,
                        guardian_name: profile.guardian_name,
                      })
                    }
                    className="btn-secondary px-3 py-1.5 text-xs"
                  >
                    {t.viewReceipt}
                  </button>
                ) : (
                  <Link href="/dashboard/fees" className="btn-primary px-3 py-1.5 text-xs">
                    {t.payNow}
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="card p-6 lg:col-span-6">
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <CalendarCheck className="h-4 w-4 text-brand-700" />
            {lang === "bn" ? "শিক্ষকের অগ্রগতি মন্তব্য" : "Teacher Progress Notes"}
          </h2>
          <div className="mt-4 space-y-3">
            {profile.progress_updates.length === 0 ? (
              <p className="text-sm text-slate-500">No progress updates recorded yet.</p>
            ) : (
              profile.progress_updates.map((p) => (
                <div
                  key={p.id}
                  className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Badge tone="blue">{p.category}</Badge>
                    <span className="flex items-center gap-0.5 text-xs font-bold text-amber-500">
                      <Star className="h-3.5 w-3.5 fill-amber-400" />
                      {p.rating}/5
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-slate-800">{p.note}</p>
                  <p className="mt-1 text-[11px] text-slate-400">
                    — {p.author_name} • {formatDate(p.created_at, lang)}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <Modal
        open={Boolean(receiptInvoice)}
        onClose={() => setReceiptInvoice(null)}
        title={t.viewReceipt}
        maxWidth="max-w-2xl"
      >
        {receiptInvoice && <PrintReceipt invoice={receiptInvoice} />}
      </Modal>
    </div>
  );
}
