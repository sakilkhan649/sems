"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  CalendarCheck,
  GraduationCap,
  Send,
  Users,
} from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageContext";
import { useToast } from "@/components/providers/AppProviders";
import { api } from "@/lib/api";
import { pickText } from "@/lib/i18n";
import { StudentItem } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { LoadingState } from "@/components/ui/EmptyState";

export default function TeacherPortalPage() {
  const { lang, t } = useLanguage();
  const { toast } = useToast();
  const [students, setStudents] = useState<StudentItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedStudentId, setSelectedStudentId] = useState("");
  const [category, setCategory] = useState("Academic");
  const [rating, setRating] = useState(5);
  const [academicStatus, setAcademicStatus] = useState("Good");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api
      .get<StudentItem[]>("/api/students")
      .then((list) => {
        setStudents(list);
        if (list.length > 0) setSelectedStudentId(String(list[0].id));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSubmitProgress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId || !note.trim()) return;
    setSubmitting(true);
    try {
      await api.post(`/api/students/${selectedStudentId}/progress`, {
        category,
        rating,
        note: note.trim(),
        academic_status: academicStatus,
      });
      toast(
        lang === "bn"
          ? "শিক্ষার্থীর অগ্রগতি আপডেট সংরক্ষিত হয়েছে!"
          : "Student progress update posted successfully!"
      );
      setNote("");
      const updated = await api.get<StudentItem[]>("/api/students");
      setStudents(updated);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to save note", "error");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingState text={t.loading} />;

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-sky-700">
          <BookOpenCheck className="h-5 w-5" />
          <span className="text-xs font-bold uppercase tracking-wider">
            {t.roleTeacher}
          </span>
        </div>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
          {t.navTeacherPanel}
        </h1>
        <p className="text-sm text-slate-500">
          {lang === "bn"
            ? "ডিজিটাল হাজিরা নিন, পরীক্ষার নম্বর এন্ট্রি করুন ও শিক্ষার্থীর অগ্রগতি আপডেট করুন।"
            : "Mark daily digital attendance, enter exam marks, and post student progress updates."}
        </p>
      </div>

      {/* Quick Action Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Link
          href="/dashboard/attendance"
          className="card group flex items-center justify-between p-5 transition hover:border-brand-300 hover:shadow-card"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
              <CalendarCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">{t.navAttendance}</p>
              <p className="text-xs text-slate-500">
                {lang === "bn" ? "এক ক্লিকে হাজিরা" : "One-click roll call"}
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-brand-700" />
        </Link>

        <Link
          href="/dashboard/exams"
          className="card group flex items-center justify-between p-5 transition hover:border-brand-300 hover:shadow-card"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">{t.navExams}</p>
              <p className="text-xs text-slate-500">
                {lang === "bn" ? "নম্বর ও অটো GPA" : "Marks & auto GPA"}
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-sky-700" />
        </Link>

        <Link
          href="/dashboard/students"
          className="card group flex items-center justify-between p-5 transition hover:border-brand-300 hover:shadow-card"
        >
          <div className="flex items-center gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">{t.navStudents}</p>
              <p className="text-xs text-slate-500">
                {lang === "bn" ? "ডিজিটাল প্রোফাইল" : "Student profiles"}
              </p>
            </div>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-amber-700" />
        </Link>
      </div>

      {/* Progress Update Form + List */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form onSubmit={handleSubmitProgress} className="card space-y-4 p-6 lg:col-span-5">
          <h2 className="text-base font-bold text-slate-900">
            {lang === "bn" ? "শিক্ষার্থীর অগ্রগতি আপডেট দিন" : "Post Student Progress Update"}
          </h2>

          <div>
            <label className="label-text">{lang === "bn" ? "শিক্ষার্থী" : "Student"}</label>
            <select
              className="input-field"
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
            >
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {pickText(lang, s.full_name, s.full_name_bn)} — {s.class_name_en} (Roll{" "}
                  {s.roll_number})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text">Category</label>
              <select
                className="input-field"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="Academic">Academic</option>
                <option value="Behavior">Behavior</option>
                <option value="Attendance">Attendance</option>
                <option value="Quran/Hifz">Quran / Hifz</option>
              </select>
            </div>
            <div>
              <label className="label-text">Rating (1-5)</label>
              <select
                className="input-field"
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
              >
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {"★".repeat(n)} ({n}/5)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="label-text">Academic Status</label>
            <select
              className="input-field"
              value={academicStatus}
              onChange={(e) => setAcademicStatus(e.target.value)}
            >
              <option value="Excellent">Excellent</option>
              <option value="Good">Good</option>
              <option value="Needs Attention">Needs Attention</option>
            </select>
          </div>

          <div>
            <label className="label-text">Teacher Note</label>
            <textarea
              rows={3}
              required
              className="input-field"
              placeholder={
                lang === "bn"
                  ? "শিক্ষার্থীর পড়াশোনার অগ্রগতি ও পরামর্শ লিখুন..."
                  : "Write progress feedback for student and guardian..."
              }
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            <Send className="h-4 w-4" />
            {submitting ? t.loading : t.save}
          </button>
        </form>

        <div className="card overflow-hidden lg:col-span-7">
          <div className="border-b border-slate-100 px-6 py-4">
            <h2 className="text-base font-bold text-slate-900">
              {lang === "bn" ? "শিক্ষার্থীদের বর্তমান অবস্থা" : "Class Students Overview"}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Student</th>
                  <th className="px-5 py-3">Attendance</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.slice(0, 10).map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3">
                      <p className="font-semibold text-slate-900">
                        {pickText(lang, s.full_name, s.full_name_bn)}
                      </p>
                      <p className="text-xs text-slate-500">
                        {pickText(lang, s.class_name_en, s.class_name_bn)} • Roll {s.roll_number}
                      </p>
                    </td>
                    <td className="px-5 py-3 font-semibold text-brand-700">
                      {s.attendance_rate}%
                    </td>
                    <td className="px-5 py-3">
                      <Badge
                        tone={
                          s.academic_status === "Excellent"
                            ? "emerald"
                            : s.academic_status === "Needs Attention"
                            ? "amber"
                            : "blue"
                        }
                      >
                        {s.academic_status}
                      </Badge>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <Link
                        href={`/dashboard/students/${s.id}`}
                        className="text-xs font-semibold text-brand-700 hover:underline"
                      >
                        View →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
