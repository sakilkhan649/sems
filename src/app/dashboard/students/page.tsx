"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Plus, Search, Users } from "lucide-react";
import { useAuth } from "@/components/providers/AuthContext";
import { useLanguage } from "@/components/providers/LanguageContext";
import { useToast } from "@/components/providers/AppProviders";
import { api } from "@/lib/api";
import { formatCurrency } from "@/lib/format";
import { pickText } from "@/lib/i18n";
import { SchoolClass, StudentItem } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { EmptyState, LoadingState } from "@/components/ui/EmptyState";

export default function StudentsPage() {
  const { user, school } = useAuth();
  const { lang, t } = useLanguage();
  const { toast } = useToast();

  const [students, setStudents] = useState<StudentItem[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [classFilter, setClassFilter] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    roll_number: "6",
    full_name: "",
    full_name_bn: "",
    gender: "male",
    blood_group: "O+",
    class_id: "",
    guardian_name: "",
    guardian_phone: "",
    address: "Gazipur Sadar",
  });

  const canManage = user?.role === "principal" || user?.role === "admin";

  const loadStudents = async () => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (classFilter) qs.set("class_id", classFilter);
      if (search.trim()) qs.set("search", search.trim());
      const [sList, cList] = await Promise.all([
        api.get<StudentItem[]>(`/api/students${qs.toString() ? `?${qs}` : ""}`),
        api.get<SchoolClass[]>("/api/classes"),
      ]);
      setStudents(sList);
      setClasses(cList);
      if (!form.class_id && cList.length > 0) {
        setForm((prev) => ({ ...prev, class_id: String(cList[0].id) }));
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStudents();
  }, [classFilter]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadStudents();
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/api/students", {
        ...form,
        roll_number: Number(form.roll_number || 1),
        class_id: Number(form.class_id),
      });
      toast(lang === "bn" ? "নতুন শিক্ষার্থী যুক্ত হয়েছে!" : "Student enrolled successfully!");
      setModalOpen(false);
      setForm({
        roll_number: "1",
        full_name: "",
        full_name_bn: "",
        gender: "male",
        blood_group: "O+",
        class_id: classes[0] ? String(classes[0].id) : "",
        guardian_name: "",
        guardian_phone: "",
        address: "Gazipur Sadar",
      });
      loadStudents();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to enroll student", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900">
            <Users className="h-6 w-6 text-brand-700" />
            {t.navStudents}
          </h1>
          <p className="text-sm text-slate-500">
            {lang === "bn"
              ? "সকল শিক্ষার্থীর ডিজিটাল প্রোফাইল, উপস্থিতি ও বকেয়া ফি দেখুন।"
              : "Browse digital student profiles, attendance rates, and fee status."}
          </p>
        </div>
        {canManage && (
          <button onClick={() => setModalOpen(true)} className="btn-primary">
            <Plus className="h-4 w-4" />
            {lang === "bn" ? "নতুন শিক্ষার্থী ভর্তি" : "Enroll Student"}
          </button>
        )}
      </div>

      {/* Filters */}
      <form onSubmit={handleSearch} className="card flex flex-wrap items-center gap-3 p-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            className="input-field pl-10"
            placeholder={t.search}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <select
          className="input-field w-auto min-w-[170px]"
          value={classFilter}
          onChange={(e) => setClassFilter(e.target.value)}
        >
          <option value="">{t.all} Classes</option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {pickText(lang, c.name_en, c.name_bn)} ({c.section})
            </option>
          ))}
        </select>
        <button type="submit" className="btn-secondary">
          {t.search.replace("...", "")}
        </button>
      </form>

      {/* Table */}
      {loading ? (
        <LoadingState text={t.loading} />
      ) : students.length === 0 ? (
        <EmptyState
          title={lang === "bn" ? "কোনো শিক্ষার্থী পাওয়া যায়নি" : "No students found"}
          description={
            lang === "bn" ? "সার্চ বা ফিল্টার পরিবর্তন করে আবার চেষ্টা করুন।" : "Try adjusting your search or class filter."
          }
        />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-3">Roll / ID</th>
                  <th className="px-5 py-3">Student</th>
                  <th className="px-5 py-3">Class</th>
                  <th className="px-5 py-3">Guardian</th>
                  <th className="px-5 py-3">Attendance</th>
                  <th className="px-5 py-3">Due Fee</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Profile</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {students.map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <span className="font-bold text-slate-900">#{s.roll_number}</span>
                      <p className="font-mono text-[11px] text-slate-400">{s.student_code}</p>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-900">
                      {pickText(lang, s.full_name, s.full_name_bn)}
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">
                      {pickText(lang, s.class_name_en, s.class_name_bn)} ({s.section})
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-slate-700">{s.guardian_name}</p>
                      <p className="text-xs text-slate-400">{s.guardian_phone}</p>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-brand-700">
                      {s.attendance_rate}%
                    </td>
                    <td className="px-5 py-3.5 font-semibold">
                      <span className={s.due_amount > 0 ? "text-rose-600" : "text-emerald-600"}>
                        {formatCurrency(s.due_amount, school.currency_symbol, lang)}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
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
                    <td className="px-5 py-3.5 text-right">
                      <Link
                        href={`/dashboard/students/${s.id}`}
                        className="btn-secondary px-3 py-1.5 text-xs"
                      >
                        {lang === "bn" ? "প্রোফাইল" : "Open"}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={lang === "bn" ? "নতুন শিক্ষার্থী ভর্তি" : "Enroll New Student"}
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text">Full Name (EN)</label>
              <input
                required
                className="input-field"
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">নাম (বাংলা)</label>
              <input
                className="input-field"
                value={form.full_name_bn}
                onChange={(e) => setForm({ ...form, full_name_bn: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Class</label>
              <select
                required
                className="input-field"
                value={form.class_id}
                onChange={(e) => setForm({ ...form, class_id: e.target.value })}
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {pickText(lang, c.name_en, c.name_bn)} ({c.section})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-text">Roll Number</label>
              <input
                type="number"
                required
                className="input-field"
                value={form.roll_number}
                onChange={(e) => setForm({ ...form, roll_number: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Guardian Name</label>
              <input
                required
                className="input-field"
                value={form.guardian_name}
                onChange={(e) => setForm({ ...form, guardian_name: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Guardian Phone</label>
              <input
                required
                className="input-field"
                value={form.guardian_phone}
                onChange={(e) => setForm({ ...form, guardian_phone: e.target.value })}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary">
              {t.cancel}
            </button>
            <button type="submit" className="btn-primary">
              {t.save}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
