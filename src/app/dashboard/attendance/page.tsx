"use client";

import React, { useEffect, useState } from "react";
import { CalendarCheck, CheckCircle2, Save } from "lucide-react";
import { useLanguage } from "@/components/providers/LanguageContext";
import { useToast } from "@/components/providers/AppProviders";
import { api } from "@/lib/api";
import { pickText } from "@/lib/i18n";
import { SchoolClass } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { LoadingState } from "@/components/ui/EmptyState";

interface AttendanceRow {
  student_id: number;
  student_code: string;
  roll_number: number;
  full_name: string;
  full_name_bn?: string | null;
  status: "present" | "absent" | "late" | "leave";
  remarks: string;
  is_marked: boolean;
}

export default function AttendancePage() {
  const { lang, t } = useLanguage();
  const { toast } = useToast();

  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [classId, setClassId] = useState("");
  const [targetDate, setTargetDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [records, setRecords] = useState<AttendanceRow[]>([]);
  const [alreadyMarked, setAlreadyMarked] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .get<SchoolClass[]>("/api/classes")
      .then((list) => {
        setClasses(list);
        if (list.length > 0) setClassId(String(list[0].id));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!classId || !targetDate) return;
    setLoading(true);
    api
      .get<{ already_marked: boolean; records: AttendanceRow[] }>(
        `/api/attendance?class_id=${classId}&date=${targetDate}`
      )
      .then((res) => {
        setRecords(res.records);
        setAlreadyMarked(res.already_marked);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [classId, targetDate]);

  const setStatus = (studentId: number, status: AttendanceRow["status"]) => {
    setRecords((prev) =>
      prev.map((r) => (r.student_id === studentId ? { ...r, status } : r))
    );
  };

  const setRemarks = (studentId: number, remarks: string) => {
    setRecords((prev) =>
      prev.map((r) => (r.student_id === studentId ? { ...r, remarks } : r))
    );
  };

  const markAllPresent = () => {
    setRecords((prev) => prev.map((r) => ({ ...r, status: "present" })));
  };

  const handleSave = async () => {
    if (!classId) return;
    setSaving(true);
    try {
      await api.post("/api/attendance/bulk", {
        class_id: Number(classId),
        date: targetDate,
        records: records.map((r) => ({
          student_id: r.student_id,
          status: r.status,
          remarks: r.remarks,
        })),
      });
      setAlreadyMarked(true);
      toast(
        lang === "bn"
          ? "ডিজিটাল হাজিরা সফলভাবে সংরক্ষিত হয়েছে!"
          : "Digital attendance saved & logged successfully!"
      );
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to save attendance", "error");
    } finally {
      setSaving(false);
    }
  };

  const counts = {
    present: records.filter((r) => r.status === "present").length,
    absent: records.filter((r) => r.status === "absent").length,
    late: records.filter((r) => r.status === "late").length,
    leave: records.filter((r) => r.status === "leave").length,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900">
            <CalendarCheck className="h-6 w-6 text-brand-700" />
            {t.navAttendance}
          </h1>
          <p className="text-sm text-slate-500">
            {lang === "bn"
              ? "শ্রেণি ও তারিখ নির্বাচন করে কয়েক ক্লিকে হাজিরা সংরক্ষণ করুন।"
              : "Select a class and date to record digital attendance in seconds."}
          </p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={markAllPresent} className="btn-secondary">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            {lang === "bn" ? "সবাই উপস্থিত" : "Mark All Present"}
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || records.length === 0}
            className="btn-primary"
          >
            <Save className="h-4 w-4" />
            {saving ? t.loading : t.save}
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="card flex flex-wrap items-center justify-between gap-4 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <select
            className="input-field w-auto min-w-[180px]"
            value={classId}
            onChange={(e) => setClassId(e.target.value)}
          >
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {pickText(lang, c.name_en, c.name_bn)} ({c.section})
              </option>
            ))}
          </select>
          <input
            type="date"
            className="input-field w-auto"
            value={targetDate}
            onChange={(e) => setTargetDate(e.target.value)}
          />
          {alreadyMarked && (
            <Badge tone="emerald">
              {lang === "bn" ? "সংরক্ষিত" : "Saved for this date"}
            </Badge>
          )}
        </div>
        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          <Badge tone="emerald">{t.present}: {counts.present}</Badge>
          <Badge tone="rose">{t.absent}: {counts.absent}</Badge>
          <Badge tone="amber">{t.late}: {counts.late}</Badge>
          <Badge tone="blue">{t.leave}: {counts.leave}</Badge>
        </div>
      </div>

      {/* Roll Call Table */}
      {loading ? (
        <LoadingState text={t.loading} />
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Roll</th>
                  <th className="px-5 py-3">Student</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((r) => (
                  <tr key={r.student_id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-bold text-slate-900">#{r.roll_number}</td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">
                        {pickText(lang, r.full_name, r.full_name_bn)}
                      </p>
                      <p className="font-mono text-[11px] text-slate-400">{r.student_code}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex flex-wrap gap-1.5">
                        {(["present", "absent", "late", "leave"] as const).map((st) => {
                          const active = r.status === st;
                          const color =
                            st === "present"
                              ? active
                                ? "bg-emerald-600 text-white"
                                : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              : st === "absent"
                              ? active
                                ? "bg-rose-600 text-white"
                                : "bg-rose-50 text-rose-700 hover:bg-rose-100"
                              : st === "late"
                              ? active
                                ? "bg-amber-500 text-white"
                                : "bg-amber-50 text-amber-700 hover:bg-amber-100"
                              : active
                              ? "bg-sky-600 text-white"
                              : "bg-sky-50 text-sky-700 hover:bg-sky-100";
                          return (
                            <button
                              key={st}
                              type="button"
                              onClick={() => setStatus(r.student_id, st)}
                              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${color}`}
                            >
                              {t[st]}
                            </button>
                          );
                        })}
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <input
                        className="input-field py-1.5 text-xs"
                        placeholder={lang === "bn" ? "মন্তব্য (ঐচ্ছিক)" : "Optional remark..."}
                        value={r.remarks}
                        onChange={(e) => setRemarks(r.student_id, e.target.value)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
