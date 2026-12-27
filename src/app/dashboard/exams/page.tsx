"use client";

import React, { useEffect, useState } from "react";
import { GraduationCap, Plus, Printer, Save } from "lucide-react";
import { useAuth } from "@/components/providers/AuthContext";
import { useLanguage } from "@/components/providers/LanguageContext";
import { useToast } from "@/components/providers/AppProviders";
import { api } from "@/lib/api";
import { getGradeBadgeTone } from "@/lib/format";
import { pickText } from "@/lib/i18n";
import { ExamItem, SchoolClass, StudentItem } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { LoadingState } from "@/components/ui/EmptyState";

interface ExamResultStudent {
  student_id: number;
  student_code: string;
  roll_number: number;
  full_name: string;
  full_name_bn?: string | null;
  total_obtained: number;
  total_possible: number;
  gpa: number;
  final_grade: string;
  subjects: Array<{
    subject: string;
    marks_obtained: number;
    total_marks: number;
    grade: string;
    gpa: number;
  }>;
}

export default function ExamsPage() {
  const { user } = useAuth();
  const { lang, t } = useLanguage();
  const { toast } = useToast();

  const canEdit = user?.role === "principal" || user?.role === "admin" || user?.role === "teacher";

  const [exams, setExams] = useState<ExamItem[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [selectedExamId, setSelectedExamId] = useState("");
  const [results, setResults] = useState<ExamResultStudent[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [createOpen, setCreateOpen] = useState(false);
  const [marksOpen, setMarksOpen] = useState(false);
  const [newExam, setNewExam] = useState({
    name_en: "",
    name_bn: "",
    term: "Annual",
    class_id: "",
  });

  // Bulk Marks Entry
  const [subject, setSubject] = useState("Mathematics");
  const [classStudents, setClassStudents] = useState<StudentItem[]>([]);
  const [marksMap, setMarksMap] = useState<Record<number, string>>({});

  const loadExams = async () => {
    setLoading(true);
    try {
      const [exList, clsList] = await Promise.all([
        api.get<ExamItem[]>("/api/exams"),
        api.get<SchoolClass[]>("/api/classes"),
      ]);
      setExams(exList);
      setClasses(clsList);
      if (exList.length > 0 && !selectedExamId) {
        setSelectedExamId(String(exList[0].id));
      }
      if (clsList.length > 0 && !newExam.class_id) {
        setNewExam((prev) => ({ ...prev, class_id: String(clsList[0].id) }));
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadExams();
  }, []);

  const loadResults = async (examId: string) => {
    if (!examId) return;
    try {
      const res = await api.get<{ results: ExamResultStudent[] }>(
        `/api/exams/${examId}/results`
      );
      setResults(res.results);
    } catch {
      setResults([]);
    }
  };

  useEffect(() => {
    loadResults(selectedExamId);
  }, [selectedExamId]);

  const openMarksModal = async () => {
    const activeExam = exams.find((e) => String(e.id) === selectedExamId);
    if (!activeExam) return;
    const qs = activeExam.class_id ? `?class_id=${activeExam.class_id}` : "";
    const stuList = await api.get<StudentItem[]>(`/api/students${qs}`);
    setClassStudents(stuList);
    const initial: Record<number, string> = {};
    stuList.forEach((s) => {
      initial[s.id] = "82";
    });
    setMarksMap(initial);
    setMarksOpen(true);
  };

  const handleSaveMarks = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/api/exams/marks/bulk", {
        exam_id: Number(selectedExamId),
        subject,
        entries: classStudents.map((s) => ({
          student_id: s.id,
          marks_obtained: Number(marksMap[s.id] || 0),
          total_marks: 100,
        })),
      });
      toast(
        lang === "bn"
          ? "নম্বর ও অটো GPA সংরক্ষিত হয়েছে!"
          : "Marks saved and GPA calculated automatically!"
      );
      setMarksOpen(false);
      loadResults(selectedExamId);
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to save marks", "error");
    }
  };

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const created = await api.post<{ id: number }>("/api/exams", {
        name_en: newExam.name_en,
        name_bn: newExam.name_bn || newExam.name_en,
        term: newExam.term,
        class_id: newExam.class_id ? Number(newExam.class_id) : null,
      });
      toast(lang === "bn" ? "নতুন পরীক্ষা তৈরি হয়েছে!" : "Exam created successfully!");
      setCreateOpen(false);
      setSelectedExamId(String(created.id));
      loadExams();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Create failed", "error");
    }
  };

  if (loading) return <LoadingState text={t.loading} />;

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900">
            <GraduationCap className="h-6 w-6 text-brand-700" />
            {t.navExams}
          </h1>
          <p className="text-sm text-slate-500">
            {lang === "bn"
              ? "স্বয়ংক্রিয় NCTB ৫.০০ GPA স্কেলসহ পরীক্ষার নম্বর এন্ট্রি ও ফলাফল শিট।"
              : "Automatic NCTB 5.00 GPA grading and printable merit result sheets."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => window.print()} className="btn-secondary">
            <Printer className="h-4 w-4" />
            {t.printReceipt}
          </button>
          {canEdit && (
            <>
              <button onClick={() => setCreateOpen(true)} className="btn-secondary">
                <Plus className="h-4 w-4" />
                {lang === "bn" ? "নতুন পরীক্ষা" : "New Exam"}
              </button>
              <button onClick={openMarksModal} className="btn-primary">
                <Save className="h-4 w-4" />
                {lang === "bn" ? "নম্বর এন্ট্রি" : "Enter Marks"}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Exam Selector */}
      <div className="no-print card flex flex-wrap items-center gap-3 p-4">
        <span className="text-xs font-bold uppercase tracking-wide text-slate-500">
          {lang === "bn" ? "পরীক্ষা নির্বাচন:" : "Select Exam:"}
        </span>
        <select
          className="input-field w-auto min-w-[260px]"
          value={selectedExamId}
          onChange={(e) => setSelectedExamId(e.target.value)}
        >
          {exams.map((ex) => (
            <option key={ex.id} value={ex.id}>
              {pickText(lang, ex.name_en, ex.name_bn)} —{" "}
              {pickText(lang, ex.class_name_en, ex.class_name_bn)}
            </option>
          ))}
        </select>
      </div>

      {/* Merit Sheet */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Rank</th>
                <th className="px-5 py-3">Student</th>
                <th className="px-5 py-3">Subjects</th>
                <th className="px-5 py-3">Total</th>
                <th className="px-5 py-3">GPA</th>
                <th className="px-5 py-3">Grade</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {results.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-10 text-center text-slate-500">
                    No results published for this exam yet.
                  </td>
                </tr>
              ) : (
                results.map((r, idx) => (
                  <tr key={r.student_id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-extrabold text-brand-700">#{idx + 1}</td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">
                        {pickText(lang, r.full_name, r.full_name_bn)}
                      </p>
                      <p className="text-xs text-slate-500">
                        Roll #{r.roll_number} • {r.student_code}
                      </p>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        {r.subjects.map((sub) => (
                          <span
                            key={sub.subject}
                            className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700"
                          >
                            {sub.subject}: <b>{sub.marks_obtained}</b> ({sub.grade})
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-slate-800">
                      {r.total_obtained} / {r.total_possible}
                    </td>
                    <td className="px-5 py-3.5 text-base font-extrabold text-slate-900">
                      {r.gpa.toFixed(2)}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone={getGradeBadgeTone(r.final_grade)}>{r.final_grade}</Badge>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Exam Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title={lang === "bn" ? "নতুন পরীক্ষা তৈরি করুন" : "Create New Exam"}
      >
        <form onSubmit={handleCreateExam} className="space-y-4">
          <div>
            <label className="label-text">Exam Name (EN)</label>
            <input
              required
              className="input-field"
              placeholder="Annual Examination 2026"
              value={newExam.name_en}
              onChange={(e) => setNewExam({ ...newExam, name_en: e.target.value })}
            />
          </div>
          <div>
            <label className="label-text">পরীক্ষার নাম (বাংলা)</label>
            <input
              className="input-field"
              placeholder="বার্ষিক পরীক্ষা ২০২৬"
              value={newExam.name_bn}
              onChange={(e) => setNewExam({ ...newExam, name_bn: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text">Term</label>
              <input
                className="input-field"
                value={newExam.term}
                onChange={(e) => setNewExam({ ...newExam, term: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Class</label>
              <select
                className="input-field"
                value={newExam.class_id}
                onChange={(e) => setNewExam({ ...newExam, class_id: e.target.value })}
              >
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {pickText(lang, c.name_en, c.name_bn)} ({c.section})
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setCreateOpen(false)} className="btn-secondary">
              {t.cancel}
            </button>
            <button type="submit" className="btn-primary">
              {t.save}
            </button>
          </div>
        </form>
      </Modal>

      {/* Bulk Marks Entry Modal */}
      <Modal
        open={marksOpen}
        onClose={() => setMarksOpen(false)}
        title={lang === "bn" ? "নম্বর এন্ট্রি (অটো GPA)" : "Bulk Marks Entry (Auto GPA)"}
      >
        <form onSubmit={handleSaveMarks} className="space-y-4">
          <div>
            <label className="label-text">Subject</label>
            <input
              required
              className="input-field"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
            />
          </div>
          <div className="max-h-72 space-y-2 overflow-y-auto rounded-xl border border-slate-200 p-3">
            {classStudents.map((s) => (
              <div
                key={s.id}
                className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2"
              >
                <div className="text-sm">
                  <span className="font-bold text-slate-500">#{s.roll_number}</span>{" "}
                  <span className="font-semibold text-slate-900">
                    {pickText(lang, s.full_name, s.full_name_bn)}
                  </span>
                </div>
                <input
                  type="number"
                  min={0}
                  max={100}
                  required
                  className="input-field w-24 py-1.5 text-center font-bold"
                  value={marksMap[s.id] ?? "0"}
                  onChange={(e) =>
                    setMarksMap({ ...marksMap, [s.id]: e.target.value })
                  }
                />
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setMarksOpen(false)} className="btn-secondary">
              {t.cancel}
            </button>
            <button type="submit" className="btn-primary">
              <Save className="h-4 w-4" />
              {t.save}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
