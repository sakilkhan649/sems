"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  CreditCard,
  Info,
  Plus,
  Receipt,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import { useAuth } from "@/components/providers/AuthContext";
import { useLanguage } from "@/components/providers/LanguageContext";
import { useToast } from "@/components/providers/AppProviders";
import { api } from "@/lib/api";
import { formatCurrency, formatDate } from "@/lib/format";
import { pickText } from "@/lib/i18n";
import { FeeInvoice, SchoolClass } from "@/lib/types";
import { StatCard } from "@/components/ui/StatCard";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { LoadingState } from "@/components/ui/EmptyState";
import { PrintReceipt } from "@/components/ui/PrintReceipt";

const PAYMENT_METHODS = [
  { id: "bkash", label: "bKash", color: "#E2136E", badge: "MFS" },
  { id: "nagad", label: "Nagad", color: "#F7941D", badge: "MFS" },
  { id: "rocket", label: "Rocket", color: "#8C3494", badge: "MFS" },
  { id: "card", label: "Visa / MasterCard", color: "#1D4ED8", badge: "CARD" },
];

export default function FeesPage() {
  const { user, school } = useAuth();
  const { lang, t } = useLanguage();
  const { toast } = useToast();

  const canManage = user?.role === "principal" || user?.role === "admin";

  const [invoices, setInvoices] = useState<FeeInvoice[]>([]);
  const [classes, setClasses] = useState<SchoolClass[]>([]);
  const [summary, setSummary] = useState({
    total_invoices: 0,
    paid_count: 0,
    unpaid_count: 0,
    total_collected: 0,
    total_due: 0,
  });
  const [filter, setFilter] = useState<"" | "paid" | "unpaid">("");
  const [loading, setLoading] = useState(true);

  // Payment Checkout Modal
  const [payInvoice, setPayInvoice] = useState<FeeInvoice | null>(null);
  const [selectedMethod, setSelectedMethod] = useState("bkash");
  const [payerPhone, setPayerPhone] = useState("01812-345678");
  const [processing, setProcessing] = useState(false);

  // Digital Receipt Modal
  const [receiptInvoice, setReceiptInvoice] = useState<FeeInvoice | null>(null);

  // Bulk Generate Modal
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkForm, setBulkForm] = useState({
    class_id: "",
    title_en: "Monthly Tuition Fee - January 2027",
    title_bn: "মাসিক বেতন - জানুয়ারি ২০২৭",
    month_label: "Jan 2027",
    due_date: "2027-01-20",
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const qs = filter ? `?status=${filter}` : "";
      const [res, clsList] = await Promise.all([
        api.get<{ summary: typeof summary; invoices: FeeInvoice[] }>(
          `/api/fees/invoices${qs}`
        ),
        api.get<SchoolClass[]>("/api/classes"),
      ]);
      setInvoices(res.invoices);
      setSummary(res.summary);
      setClasses(clsList);
      if (clsList.length > 0 && !bulkForm.class_id) {
        setBulkForm((p) => ({ ...p, class_id: String(clsList[0].id) }));
      }
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [filter]);

  const handleConfirmPay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!payInvoice) return;
    setProcessing(true);
    try {
      const res = await api.post<{ invoice: FeeInvoice }>(
        `/api/fees/invoices/${payInvoice.id}/pay`,
        {
          method: selectedMethod,
          payer_phone: payerPhone,
        }
      );
      toast(
        lang === "bn"
          ? "পেমেন্ট সফল হয়েছে! ডিজিটাল রসিদ তৈরি হয়েছে।"
          : "Payment successful! Instant digital receipt generated."
      );
      setPayInvoice(null);
      setReceiptInvoice(res.invoice);
      loadData();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Payment failed", "error");
    } finally {
      setProcessing(false);
    }
  };

  const handleBulkGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post<{ created_count: number }>(
        "/api/fees/invoices/bulk-generate",
        {
          class_id: Number(bulkForm.class_id),
          title_en: bulkForm.title_en,
          title_bn: bulkForm.title_bn,
          fee_type: "tuition",
          month_label: bulkForm.month_label,
          due_date: bulkForm.due_date,
        }
      );
      toast(
        lang === "bn"
          ? `${res.created_count} টি নতুন ইনভয়েস তৈরি হয়েছে!`
          : `Generated ${res.created_count} invoices successfully!`
      );
      setBulkOpen(false);
      loadData();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Failed to generate invoices", "error");
    }
  };

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-slate-900">
            <CreditCard className="h-6 w-6 text-brand-700" />
            {t.navFees}
          </h1>
          <p className="text-sm text-slate-500">
            {lang === "bn"
              ? "বিকাশ, নগদ, রকেট বা কার্ডের মাধ্যমে অনলাইন পেমেন্ট ও তাৎক্ষণিক ডিজিটাল রসিদ।"
              : "Online fee checkout via bKash, Nagad, Rocket, or Card with instant digital receipts."}
          </p>
        </div>
        {canManage && (
          <button onClick={() => setBulkOpen(true)} className="btn-primary">
            <Plus className="h-4 w-4" />
            {lang === "bn" ? "মাসিক ইনভয়েস তৈরি" : "Generate Monthly Fees"}
          </button>
        )}
      </div>

      {/* Demo mode banner */}
      <div className="no-print flex items-center gap-2.5 rounded-2xl border border-brand-200 bg-brand-50/70 px-4 py-3 text-xs font-medium text-brand-900">
        <Info className="h-4 w-4 shrink-0 text-brand-700" />
        <span>{t.demoPaymentNote}</span>
      </div>

      {/* KPIs */}
      <div className="no-print grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label={t.feeCollected}
          value={formatCurrency(summary.total_collected, school.currency_symbol, lang)}
          hint={`${summary.paid_count} ${t.paid}`}
          icon={CheckCircle2}
          tone="emerald"
        />
        <StatCard
          label={t.feeDue}
          value={formatCurrency(summary.total_due, school.currency_symbol, lang)}
          hint={`${summary.unpaid_count} ${t.unpaid}`}
          icon={Wallet}
          tone="rose"
        />
        <StatCard
          label={lang === "bn" ? "মোট ইনভয়েস" : "Total Invoices"}
          value={summary.total_invoices}
          icon={Receipt}
          tone="blue"
        />
      </div>

      {/* Filter Bar */}
      <div className="no-print flex flex-wrap gap-2">
        {[
          { key: "", label: t.all },
          { key: "unpaid", label: t.unpaid },
          { key: "paid", label: t.paid },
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

      {loading ? (
        <LoadingState text={t.loading} />
      ) : (
        <div className="no-print card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-5 py-3">Invoice</th>
                  <th className="px-5 py-3">Student</th>
                  <th className="px-5 py-3">Fee Title</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Due Date</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-slate-700">
                      {inv.invoice_no}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-slate-900">
                        {pickText(lang, inv.student_name, inv.student_name_bn)}
                      </p>
                      <p className="text-xs text-slate-500">
                        {pickText(lang, inv.class_name_en, inv.class_name_bn)} • Roll{" "}
                        {inv.roll_number}
                      </p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-700">
                      {pickText(lang, inv.title_en, inv.title_bn)}
                    </td>
                    <td className="px-5 py-3.5 font-bold text-slate-900">
                      {formatCurrency(inv.amount, school.currency_symbol, lang)}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500">
                      {formatDate(inv.due_date, lang)}
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone={inv.status === "paid" ? "emerald" : "rose"}>
                        {inv.status === "paid" ? t.paid : t.unpaid}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {inv.status === "paid" ? (
                        <button
                          onClick={() => setReceiptInvoice(inv)}
                          className="btn-secondary px-3 py-1.5 text-xs"
                        >
                          <Receipt className="h-3.5 w-3.5" />
                          {t.viewReceipt}
                        </button>
                      ) : (
                        <button
                          onClick={() => {
                            setPayInvoice(inv);
                            setPayerPhone(inv.guardian_phone || "01812-345678");
                          }}
                          className="btn-primary px-3 py-1.5 text-xs"
                        >
                          {t.payNow}
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Automated Online Checkout Modal */}
      <Modal
        open={Boolean(payInvoice)}
        onClose={() => setPayInvoice(null)}
        title={lang === "bn" ? "অনলাইন অটো পেমেন্ট" : "Automated Online Payment"}
        subtitle={payInvoice ? `${payInvoice.invoice_no} • ${payInvoice.student_name}` : ""}
      >
        {payInvoice && (
          <form onSubmit={handleConfirmPay} className="space-y-5">
            <div className="rounded-2xl bg-slate-900 p-4 text-white">
              <p className="text-xs text-slate-300">
                {pickText(lang, payInvoice.title_en, payInvoice.title_bn)}
              </p>
              <p className="mt-1 text-3xl font-extrabold text-emerald-300">
                {formatCurrency(payInvoice.amount, school.currency_symbol, lang)}
              </p>
            </div>

            <div>
              <label className="label-text">
                {lang === "bn" ? "পেমেন্ট মাধ্যম নির্বাচন করুন" : "Choose Payment Gateway"}
              </label>
              <div className="grid grid-cols-2 gap-3">
                {PAYMENT_METHODS.map((pm) => {
                  const active = selectedMethod === pm.id;
                  return (
                    <button
                      key={pm.id}
                      type="button"
                      onClick={() => setSelectedMethod(pm.id)}
                      className={`flex items-center justify-between rounded-xl border p-3.5 text-left transition ${
                        active
                          ? "border-brand-600 bg-brand-50 ring-2 ring-brand-500/20"
                          : "border-slate-200 bg-white hover:bg-slate-50"
                      }`}
                    >
                      <div>
                        <span
                          className="block h-2.5 w-8 rounded-full"
                          style={{ backgroundColor: pm.color }}
                        />
                        <p className="mt-2 text-sm font-bold text-slate-900">{pm.label}</p>
                      </div>
                      <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-500">
                        {pm.badge}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className="label-text">
                {selectedMethod === "card" ? "Card Holder Phone" : `${selectedMethod.toUpperCase()} Account Number`}
              </label>
              <input
                required
                className="input-field"
                value={payerPhone}
                onChange={(e) => setPayerPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
              />
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500">
              <ShieldCheck className="h-4 w-4 text-emerald-600" />
              <span>{t.demoPaymentNote}</span>
            </div>

            <button
              type="submit"
              disabled={processing}
              className="btn-primary w-full py-3"
            >
              {processing
                ? lang === "bn"
                  ? "প্রক্রিয়াধীন..."
                  : "Processing payment..."
                : `${t.payNow} — ${formatCurrency(payInvoice.amount, school.currency_symbol, lang)}`}
            </button>
          </form>
        )}
      </Modal>

      {/* Instant Printable Receipt Modal */}
      <Modal
        open={Boolean(receiptInvoice)}
        onClose={() => setReceiptInvoice(null)}
        title={t.viewReceipt}
        maxWidth="max-w-2xl"
      >
        {receiptInvoice && <PrintReceipt invoice={receiptInvoice} />}
      </Modal>

      {/* Bulk Generate Monthly Fees */}
      <Modal
        open={bulkOpen}
        onClose={() => setBulkOpen(false)}
        title={lang === "bn" ? "শ্রেণির সকলের জন্য মাসিক ইনভয়েস" : "Bulk Generate Monthly Invoices"}
      >
        <form onSubmit={handleBulkGenerate} className="space-y-4">
          <div>
            <label className="label-text">Class</label>
            <select
              className="input-field"
              value={bulkForm.class_id}
              onChange={(e) => setBulkForm({ ...bulkForm, class_id: e.target.value })}
            >
              {classes.map((c) => (
                <option key={c.id} value={c.id}>
                  {pickText(lang, c.name_en, c.name_bn)} ({c.section}) —{" "}
                  {formatCurrency(c.monthly_fee, school.currency_symbol, lang)}/student
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label-text">Title (EN)</label>
            <input
              required
              className="input-field"
              value={bulkForm.title_en}
              onChange={(e) => setBulkForm({ ...bulkForm, title_en: e.target.value })}
            />
          </div>
          <div>
            <label className="label-text">শিরোনাম (বাংলা)</label>
            <input
              required
              className="input-field"
              value={bulkForm.title_bn}
              onChange={(e) => setBulkForm({ ...bulkForm, title_bn: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label-text">Month Label</label>
              <input
                required
                className="input-field"
                value={bulkForm.month_label}
                onChange={(e) => setBulkForm({ ...bulkForm, month_label: e.target.value })}
              />
            </div>
            <div>
              <label className="label-text">Due Date</label>
              <input
                type="date"
                required
                className="input-field"
                value={bulkForm.due_date}
                onChange={(e) => setBulkForm({ ...bulkForm, due_date: e.target.value })}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setBulkOpen(false)} className="btn-secondary">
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
