"use client";

import React, { useEffect, useState } from "react";
import { Building2, Plus, Save, Settings, Trash2, Users } from "lucide-react";
import { useAuth } from "@/components/providers/AuthContext";
import { useLanguage } from "@/components/providers/LanguageContext";
import { useToast } from "@/components/providers/AppProviders";
import { api } from "@/lib/api";
import { pickText } from "@/lib/i18n";
import { formatCurrency } from "@/lib/format";
import { SchoolClass, SchoolSettings, TeacherItem } from "@/lib/types";
import { LoadingState } from "@/components/ui/EmptyState";
import { Badge } from "@/components/ui/Badge";

export default function AdminPanelPage() {
  const { school, refreshSchool } = useAuth();
  const { lang, t } = useLanguage();
  const { toast } = useToast();

  const [tab, setTab] = useState<"branding" | "classes" | "teachers">("branding");
  const [form, setForm] = useState<Partial<SchoolSettings>>(school);
  const [saving, setSaving] = useState(false);

  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [teachers, setTeachers] = useState<TeacherItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Add class form
  const [newClass, setNewClass] = useState({
    name_en: "",
    name_bn: "",
    section: "A",
    room_no: "105",
    monthly_fee: "1600",
    class_teacher_id: "",
  });

  // Add teacher form
  const [newTeacher, setNewTeacher] = useState({
    full_name: "",
    full_name_bn: "",
    designation: "Assistant Teacher",
    subject: "",
    phone: "",
    salary: "22000",
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [sData, cData, tData] = await Promise.all([
        api.get<SchoolSettings>("/api/settings"),
        api.get<SchoolClass[]>("/api/classes"),
        api.get<TeacherItem[]>("/api/teachers"),
      ]);
      setForm(sData);
      setClasses(cData);
      setTeachers(tData);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSaveBranding = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.put("/api/settings", {
        ...form,
        default_monthly_fee: Number(form.default_monthly_fee || 1500),
      });
      await refreshSchool();
      toast(
        lang === "bn"
          ? "প্রতিষ্ঠানের তথ্য সফলভাবে আপডেট হয়েছে!"
          : "Institution branding updated live across the portal!"
      );
    } catch (err) {
      toast(err instanceof Error ? err.message : "Update failed", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleAddClass = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/api/classes", {
        name_en: newClass.name_en,
        name_bn: newClass.name_bn || newClass.name_en,
        section: newClass.section || "A",
        room_no: newClass.room_no || "101",
        monthly_fee: Number(newClass.monthly_fee || 1500),
        class_teacher_id: newClass.class_teacher_id ? Number(newClass.class_teacher_id) : null,
      });
      setNewClass({ name_en: "", name_bn: "", section: "A", room_no: "105", monthly_fee: "1600", class_teacher_id: "" });
      toast(lang === "bn" ? "নতুন শ্রেণি যোগ হয়েছে!" : "New class added successfully!");
      loadData();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to add class", "error");
    }
  };

  const handleDeleteClass = async (id: number) => {
    try {
      await api.delete(`/api/classes/${id}`);
      toast(lang === "bn" ? "শ্রেণি মুছে ফেলা হয়েছে" : "Class removed");
      loadData();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Delete failed", "error");
    }
  };

  const handleAddTeacher = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/api/teachers", {
        full_name: newTeacher.full_name,
        full_name_bn: newTeacher.full_name_bn || newTeacher.full_name,
        designation: newTeacher.designation,
        subject: newTeacher.subject,
        phone: newTeacher.phone,
        salary: Number(newTeacher.salary || 22000),
      });
      setNewTeacher({ full_name: "", full_name_bn: "", designation: "Assistant Teacher", subject: "", phone: "", salary: "22000" });
      toast(lang === "bn" ? "শিক্ষক সফলভাবে যুক্ত হয়েছে!" : "Teacher added successfully!");
      loadData();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to add teacher", "error");
    }
  };

  const handleDeleteTeacher = async (id: number) => {
    try {
      await api.delete(`/api/teachers/${id}`);
      toast(lang === "bn" ? "শিক্ষক মুছে ফেলা হয়েছে" : "Teacher removed");
      loadData();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Delete failed", "error");
    }
  };

  if (loading) return <LoadingState text={t.loading} />;

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-purple-700">
          <Settings className="h-5 w-5" />
          <span className="text-xs font-bold uppercase tracking-wider">
            {t.roleAdmin}
          </span>
        </div>
        <h1 className="mt-1 text-2xl font-extrabold text-slate-900">
          {t.navAdminPanel}
        </h1>
        <p className="text-sm text-slate-500">
          {lang === "bn"
            ? "কোনো কোডিং ছাড়াই প্রতিষ্ঠানের নাম, লোগো, শ্রেণি ও শিক্ষক পরিচালনা করুন।"
            : "Update institution branding, classes, fees, and faculty with zero coding."}
        </p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {[
          { key: "branding", label: lang === "bn" ? "ব্র্যান্ডিং ও সেটিংস" : "School Branding", icon: Building2 },
          { key: "classes", label: lang === "bn" ? "শ্রেণি ও ফি" : "Classes & Fees", icon: Settings },
          { key: "teachers", label: lang === "bn" ? "শিক্ষক পরিচালনা" : "Manage Teachers", icon: Users },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key as typeof tab)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                tab === item.key
                  ? "bg-brand-700 text-white shadow-sm"
                  : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
              }`}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === "branding" && (
        <form onSubmit={handleSaveBranding} className="card space-y-5 p-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Institution Name (English)</label>
              <input
                className="input-field"
                value={form.name_en || ""}
                onChange={(e) => setForm({ ...form, name_en: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label-text">প্রতিষ্ঠানের নাম (বাংলা)</label>
              <input
                className="input-field"
                value={form.name_bn || ""}
                onChange={(e) => setForm({ ...form, name_bn: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label-text">Tagline (English)</label>
              <input
                className="input-field"
                value={form.tagline_en || ""}
                onChange={(e) => setForm({ ...form, tagline_en: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">ট্যাগলাইন (বাংলা)</label>
              <input
                className="input-field"
                value={form.tagline_bn || ""}
                onChange={(e) => setForm({ ...form, tagline_bn: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Address (English)</label>
              <input
                className="input-field"
                value={form.address_en || ""}
                onChange={(e) => setForm({ ...form, address_en: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">ঠিকানা (বাংলা)</label>
              <input
                className="input-field"
                value={form.address_bn || ""}
                onChange={(e) => setForm({ ...form, address_bn: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Phone</label>
              <input
                className="input-field"
                value={form.phone || ""}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Email</label>
              <input
                className="input-field"
                value={form.email || ""}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">EIIN Number</label>
              <input
                className="input-field"
                value={form.eiin || ""}
                onChange={(e) => setForm({ ...form, eiin: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Academic Year</label>
              <input
                className="input-field"
                value={form.academic_year || ""}
                onChange={(e) => setForm({ ...form, academic_year: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Logo URL</label>
              <input
                className="input-field"
                value={form.logo_url || ""}
                onChange={(e) => setForm({ ...form, logo_url: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Default Monthly Fee</label>
              <input
                type="number"
                className="input-field"
                value={form.default_monthly_fee ?? 1500}
                onChange={(e) =>
                  setForm({ ...form, default_monthly_fee: Number(e.target.value) })
                }
              />
            </div>
          </div>
          <div className="flex justify-end border-t border-slate-100 pt-4">
            <button type="submit" disabled={saving} className="btn-primary">
              <Save className="h-4 w-4" />
              {saving ? t.loading : t.save}
            </button>
          </div>
        </form>
      )}

      {tab === "classes" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form onSubmit={handleAddClass} className="card space-y-4 p-6 lg:col-span-4">
            <h3 className="text-base font-bold text-slate-900">
              {lang === "bn" ? "নতুন শ্রেণি যোগ করুন" : "Add New Class"}
            </h3>
            <div>
              <label className="label-text">Class Name (EN)</label>
              <input
                className="input-field"
                placeholder="Class 9"
                required
                value={newClass.name_en}
                onChange={(e) => setNewClass({ ...newClass, name_en: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">শ্রেণির নাম (বাংলা)</label>
              <input
                className="input-field"
                placeholder="নবম শ্রেণি"
                value={newClass.name_bn}
                onChange={(e) => setNewClass({ ...newClass, name_bn: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label-text">Section</label>
                <input
                  className="input-field"
                  value={newClass.section}
                  onChange={(e) => setNewClass({ ...newClass, section: e.target.value })}
                />
              </div>
              <div>
                <label className="label-text">Room</label>
                <input
                  className="input-field"
                  value={newClass.room_no}
                  onChange={(e) => setNewClass({ ...newClass, room_no: e.target.value })}
                />
              </div>
            </div>
            <div>
              <label className="label-text">Monthly Fee ({school.currency_symbol})</label>
              <input
                type="number"
                className="input-field"
                value={newClass.monthly_fee}
                onChange={(e) => setNewClass({ ...newClass, monthly_fee: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Class Teacher</label>
              <select
                className="input-field"
                value={newClass.class_teacher_id}
                onChange={(e) =>
                  setNewClass({ ...newClass, class_teacher_id: e.target.value })
                }
              >
                <option value="">-- Select Teacher --</option>
                {teachers.map((tch) => (
                  <option key={tch.id} value={tch.id}>
                    {tch.full_name}
                  </option>
                ))}
              </select>
            </div>
            <button type="submit" className="btn-primary w-full">
              <Plus className="h-4 w-4" />
              {lang === "bn" ? "শ্রেণি যুক্ত করুন" : "Add Class"}
            </button>
          </form>

          <div className="card overflow-hidden lg:col-span-8">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Class</th>
                    <th className="px-5 py-3">Teacher</th>
                    <th className="px-5 py-3">Monthly Fee</th>
                    <th className="px-5 py-3">Students</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {classes.map((c) => (
                    <tr key={c.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3.5 font-semibold text-slate-900">
                        {pickText(lang, c.name_en, c.name_bn)} ({c.section})
                        <p className="text-xs font-normal text-slate-400">Room {c.room_no}</p>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">
                        {pickText(lang, c.class_teacher_name, c.class_teacher_name_bn) || "-"}
                      </td>
                      <td className="px-5 py-3.5 font-semibold text-brand-700">
                        {formatCurrency(c.monthly_fee, school.currency_symbol, lang)}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge tone="blue">{c.student_count}</Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={() => handleDeleteClass(c.id)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          title={t.delete}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === "teachers" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <form onSubmit={handleAddTeacher} className="card space-y-4 p-6 lg:col-span-4">
            <h3 className="text-base font-bold text-slate-900">
              {lang === "bn" ? "নতুন শিক্ষক যোগ করুন" : "Add Teacher"}
            </h3>
            <div>
              <label className="label-text">Full Name (EN)</label>
              <input
                className="input-field"
                required
                value={newTeacher.full_name}
                onChange={(e) => setNewTeacher({ ...newTeacher, full_name: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">পূর্ণ নাম (বাংলা)</label>
              <input
                className="input-field"
                value={newTeacher.full_name_bn}
                onChange={(e) =>
                  setNewTeacher({ ...newTeacher, full_name_bn: e.target.value })
                }
              />
            </div>
            <div>
              <label className="label-text">Subject</label>
              <input
                className="input-field"
                required
                placeholder="Physics / Arabic"
                value={newTeacher.subject}
                onChange={(e) => setNewTeacher({ ...newTeacher, subject: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Phone</label>
              <input
                className="input-field"
                value={newTeacher.phone}
                onChange={(e) => setNewTeacher({ ...newTeacher, phone: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Salary ({school.currency_symbol})</label>
              <input
                type="number"
                className="input-field"
                value={newTeacher.salary}
                onChange={(e) => setNewTeacher({ ...newTeacher, salary: e.target.value })}
              />
            </div>
            <button type="submit" className="btn-primary w-full">
              <Plus className="h-4 w-4" />
              {lang === "bn" ? "শিক্ষক যুক্ত করুন" : "Add Teacher"}
            </button>
          </form>

          <div className="card overflow-hidden lg:col-span-8">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Name</th>
                    <th className="px-5 py-3">Subject</th>
                    <th className="px-5 py-3">Phone</th>
                    <th className="px-5 py-3">Salary</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {teachers.map((tch) => (
                    <tr key={tch.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">
                          {pickText(lang, tch.full_name, tch.full_name_bn)}
                        </p>
                        <p className="text-xs text-slate-400">{tch.employee_code}</p>
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">{tch.subject}</td>
                      <td className="px-5 py-3.5 text-slate-600">{tch.phone || "-"}</td>
                      <td className="px-5 py-3.5 font-semibold text-slate-800">
                        {formatCurrency(tch.salary, school.currency_symbol, lang)}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={() => handleDeleteTeacher(tch.id)}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          title={t.delete}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
