"use client";

import React, { useEffect, useState } from "react";
import { Plus, Trash2, TrendingDown, TrendingUp, Wallet } from "lucide-react";
import { useAuth } from "@/components/providers/AuthContext";
import { useLanguage } from "@/components/providers/LanguageContext";
import { useToast } from "@/components/providers/AppProviders";
import { api } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/format";
import { FinanceSummary } from "@/lib/types";
import { StatCard } from "@/components/ui/StatCard";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { LoadingState } from "@/components/ui/EmptyState";
import { FinanceCompareBars } from "@/components/charts/SimpleCharts";

export default function FinancePage() {
  const { school } = useAuth();
  const { lang, t } = useLanguage();
  const { toast } = useToast();

  const [data, setData] = useState<FinanceSummary | null>(null);
  const [filter, setFilter] = useState<"" | "income" | "expense">("");
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const [form, setForm] = useState({
    entry_type: "expense" as "income" | "expense",
    category: "Utilities",
    description: "",
    amount: "",
    entry_date: new Date().toISOString().slice(0, 10),
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const qs = filter ? `?entry_type=${filter}` : "";
      const res = await api.get<FinanceSummary>(`/api/finance/summary${qs}`);
      setData(res);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [filter]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post("/api/finance/entries", {
        ...form,
        amount: Number(form.amount),
      });
      toast(lang === "bn" ? "হিসাব এন্ট্রি সংরক্ষিত হয়েছে!" : "Ledger entry recorded!");
      setModalOpen(false);
      setForm({
        entry_type: "expense",
        category: "Utilities",
        description: "",
        amount: "",
        entry_date: new Date().toISOString().slice(0, 10),
      });
      loadData();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to save", "error");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/api/finance/entries/${id}`);
      toast(lang === "bn" ? "এন্ট্রি মুছে ফেলা হয়েছে" : "Entry removed");
      loadData();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Delete failed", "error");
    }
  };

  if (loading || !data) return <LoadingState text={t.loading} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900">
            <Wallet className="h-6 w-6 text-brand-700" />
            {t.navFinance}
          </h1>
          <p className="text-sm text-slate-500">
            {lang === "bn"
              ? "প্রতিষ্ঠানের সকল আয়-ব্যয়ের স্বচ্ছ ডিজিটাল হিসাবরক্ষণ।"
              : "Transparent institutional income and expense accounting ledger."}
          </p>
        </div>
        <button onClick={() => setModalOpen(true)} className="btn-primary">
          <Plus className="h-4 w-4" />
          {lang === "bn" ? "নতুন হিসাব যোগ করুন" : "Add Entry"}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label={t.totalIncome}
          value={formatCurrency(data.total_income, school.currency_symbol, lang)}
          icon={TrendingUp}
          tone="emerald"
        />
        <StatCard
          label={t.totalExpense}
          value={formatCurrency(data.total_expense, school.currency_symbol, lang)}
          icon={TrendingDown}
          tone="rose"
        />
        <StatCard
          label={t.netBalance}
          value={formatCurrency(data.net_balance, school.currency_symbol, lang)}
          icon={Wallet}
          tone={data.net_balance >= 0 ? "emerald" : "rose"}
        />
      </div>

      <div className="card p-6">
        <FinanceCompareBars
          income={data.total_income}
          expense={data.total_expense}
          incomeLabel={t.totalIncome}
          expenseLabel={t.totalExpense}
          formatFn={(v) => formatCurrency(v, school.currency_symbol, lang)}
        />
      </div>

      <div className="flex gap-2">
        {[
          { key: "", label: t.all },
          { key: "income", label: lang === "bn" ? "আয়" : "Income" },
          { key: "expense", label: lang === "bn" ? "ব্যয়" : "Expense" },
        ].map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key as typeof filter)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
              filter === f.key
                ? "bg-brand-700 text-white"
                : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50"
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Type</th>
                <th className="px-5 py-3">Category</th>
                <th className="px-5 py-3">Description</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.entries.map((entry) => (
                <tr key={entry.id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 text-xs text-slate-500">
                    {formatDate(entry.entry_date, lang)}
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge tone={entry.entry_type === "income" ? "emerald" : "rose"}>
                      {entry.entry_type}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 font-medium text-slate-700">
                    {entry.category}
                  </td>
                  <td className="px-5 py-3.5 text-slate-800">
                    {entry.description}
                    <p className="font-mono text-[10px] text-slate-400">
                      {entry.reference_no} • {entry.recorded_by}
                    </p>
                  </td>
                  <td
                    className={`px-5 py-3.5 font-bold ${
                      entry.entry_type === "income" ? "text-emerald-700" : "text-rose-600"
                    }`}
                  >
                    {entry.entry_type === "income" ? "+" : "-"}
                    {formatCurrency(entry.amount, school.currency_symbol, lang)}
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <button
                      onClick={() => handleDelete(entry.id)}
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

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={lang === "bn" ? "নতুন আয়/ব্যয় এন্ট্রি" : "Record Income / Expense"}
      >
        <form onSubmit={handleAdd} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text">Type</label>
              <select
                className="input-field"
                value={form.entry_type}
                onChange={(e) =>
                  setForm({ ...form, entry_type: e.target.value as "income" | "expense" })
                }
              >
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>
            <div>
              <label className="label-text">Category</label>
              <input
                required
                className="input-field"
                placeholder="Salaries / Utilities / Donation"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              />
            </div>
          </div>
          <div>
            <label className="label-text">Description</label>
            <input
              required
              className="input-field"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text">Amount ({school.currency_symbol})</label>
              <input
                type="number"
                required
                min={1}
                className="input-field"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Date</label>
              <input
                type="date"
                required
                className="input-field"
                value={form.entry_date}
                onChange={(e) => setForm({ ...form, entry_date: e.target.value })}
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
