"use client";

import React, { useEffect, useState } from "react";
import { Bell, Pin, Plus, Trash2 } from "lucide-react";
import { useAuth } from "@/components/providers/AuthContext";
import { useLanguage } from "@/components/providers/LanguageContext";
import { useToast } from "@/components/providers/AppProviders";
import { api } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { pickText } from "@/lib/i18n";
import { NoticeItem } from "@/lib/types";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { LoadingState } from "@/components/ui/EmptyState";

export default function NoticesPage() {
  const { user } = useAuth();
  const { lang, t } = useLanguage();
  const { toast } = useToast();

  const canPublish =
    user?.role === "principal" || user?.role === "admin" || user?.role === "teacher";
  const canDelete = user?.role === "principal" || user?.role === "admin";

  const [notices, setNotices] = useState<NoticeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    title_en: "",
    title_bn: "",
    content_en: "",
    content_bn: "",
    audience: "all",
    priority: "normal",
    is_pinned: false,
  });

  const loadNotices = async () => {
    setLoading(true);
    try {
      const list = await api.get<NoticeItem[]>("/api/notices");
      setNotices(list);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotices();
  }, []);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/api/notices", {
        ...form,
        title_bn: form.title_bn || form.title_en,
        content_bn: form.content_bn || form.content_en,
      });
      toast(lang === "bn" ? "নোটিশ প্রকাশিত হয়েছে!" : "Notice published!");
      setModalOpen(false);
      setForm({
        title_en: "",
        title_bn: "",
        content_en: "",
        content_bn: "",
        audience: "all",
        priority: "normal",
        is_pinned: false,
      });
      loadNotices();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to publish", "error");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/api/notices/${id}`);
      toast(lang === "bn" ? "নোটিশ মুছে ফেলা হয়েছে" : "Notice deleted");
      loadNotices();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Delete failed", "error");
    }
  };

  if (loading) return <LoadingState text={t.loading} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900">
            <Bell className="h-6 w-6 text-brand-700" />
            {t.navNotices}
          </h1>
          <p className="text-sm text-slate-500">
            {lang === "bn"
              ? "সকল শিক্ষক, শিক্ষার্থী ও অভিভাবকদের জন্য জরুরি ঘোষণা।"
              : "Official announcements for teachers, students, and guardians."}
          </p>
        </div>
        {canPublish && (
          <button onClick={() => setModalOpen(true)} className="btn-primary">
            <Plus className="h-4 w-4" />
            {lang === "bn" ? "নতুন নোটিশ প্রকাশ" : "Publish Notice"}
          </button>
        )}
      </div>

      <div className="space-y-4">
        {notices.map((n) => (
          <article key={n.id} className="card p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {n.is_pinned && <Pin className="h-4 w-4 text-brand-700" />}
                <h2 className="text-lg font-bold text-slate-900">
                  {pickText(lang, n.title_en, n.title_bn)}
                </h2>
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
                <Badge tone="blue">{n.audience}</Badge>
              </div>
              {canDelete && (
                <button
                  onClick={() => handleDelete(n.id)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  title={t.delete}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              {pickText(lang, n.content_en, n.content_bn)}
            </p>
            <p className="mt-4 text-xs text-slate-400">
              {n.author_name} • {formatDate(n.published_at, lang)}
            </p>
          </article>
        ))}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={lang === "bn" ? "নতুন নোটিশ প্রকাশ করুন" : "Publish Notice"}
      >
        <form onSubmit={handlePublish} className="space-y-4">
          <div>
            <label className="label-text">Title (EN)</label>
            <input
              required
              className="input-field"
              value={form.title_en}
              onChange={(e) => setForm({ ...form, title_en: e.target.value })}
            />
          </div>
          <div>
            <label className="label-text">শিরোনাম (বাংলা)</label>
            <input
              className="input-field"
              value={form.title_bn}
              onChange={(e) => setForm({ ...form, title_bn: e.target.value })}
            />
          </div>
          <div>
            <label className="label-text">Content (EN)</label>
            <textarea
              required
              rows={3}
              className="input-field"
              value={form.content_en}
              onChange={(e) => setForm({ ...form, content_en: e.target.value })}
            />
          </div>
          <div>
            <label className="label-text">বিস্তারিত (বাংলা)</label>
            <textarea
              rows={3}
              className="input-field"
              value={form.content_bn}
              onChange={(e) => setForm({ ...form, content_bn: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text">Audience</label>
              <select
                className="input-field"
                value={form.audience}
                onChange={(e) => setForm({ ...form, audience: e.target.value })}
              >
                <option value="all">All</option>
                <option value="teachers">Teachers</option>
                <option value="students">Students</option>
                <option value="parents">Parents</option>
              </select>
            </div>
            <div>
              <label className="label-text">Priority</label>
              <select
                className="input-field"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              >
                <option value="normal">Normal</option>
                <option value="important">Important</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={form.is_pinned}
              onChange={(e) => setForm({ ...form, is_pinned: e.target.checked })}
            />
            Pin this notice at the top
          </label>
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
