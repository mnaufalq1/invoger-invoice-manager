"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Check,
  FileText,
  ScrollText,
  Calendar,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import AppShell from "@/components/app-shell";

type SubscriptionDetail = {
  planCode: string;
  isPremium: boolean;
  activeUntil: string | null;
  usage: {
    invoiceCount: number;
    maxInvoices: number;
    quotationCount: number;
    maxQuotations: number;
  };
};

export default function SubscriptionSettingsPage() {
  const router = useRouter();
  const [sub, setSub] = useState<SubscriptionDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [upgrading, setUpgrading] = useState(false);
  const [msg, setMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const loadSubscription = useCallback(async () => {
    try {
      const res = await fetch("/api/subscription");
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      if (res.ok) {
        const data = await res.json();
        const quota = data.quotaSummary;
        const currentSub = data.currentSubscription || quota?.subscription;

        setSub({
          planCode: currentSub?.planCode || "FREE",
          isPremium: Boolean(currentSub?.isPremium),
          activeUntil: currentSub?.currentPeriodEnd || null,
          usage: {
            invoiceCount: quota?.invoices?.used ?? 0,
            maxInvoices: quota?.invoices?.limit ?? 10,
            quotationCount: quota?.quotations?.used ?? 0,
            maxQuotations: quota?.quotations?.limit ?? 10,
          },
        });
      }
    } catch {
      setMsg({ type: "error", text: "Gagal memuat status langganan." });
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadSubscription();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadSubscription]);

  async function handleUpgrade() {
    setUpgrading(true);
    setMsg(null);
    try {
      const res = await fetch("/api/subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planCode: "PREMIUM" }),
      });
      if (res.ok) {
        setMsg({
          type: "success",
          text: "Paket Premium berhasil diaktifkan / diperpanjang 30 hari!",
        });
        if (typeof window !== "undefined") {
          window.dispatchEvent(new Event("subscription-changed"));
        }
        await loadSubscription();
      } else {
        const err = await res.json().catch(() => ({}));
        setMsg({
          type: "error",
          text: err.error || "Gagal memperbarui langganan.",
        });
      }
    } catch {
      setMsg({ type: "error", text: "Terjadi kesalahan jaringan." });
    } finally {
      setUpgrading(false);
    }
  }

  const isPremium = sub?.isPremium ?? false;
  const maxInvoices = sub?.usage?.maxInvoices ?? 10;
  const invoiceCount = sub?.usage?.invoiceCount ?? 0;
  const maxQuotations = sub?.usage?.maxQuotations ?? 10;
  const quotationCount = sub?.usage?.quotationCount ?? 0;

  const invoicePercent =
    maxInvoices > 0
      ? Math.min(100, Math.round((invoiceCount / maxInvoices) * 100))
      : 0;
  const quotationPercent =
    maxQuotations > 0
      ? Math.min(100, Math.round((quotationCount / maxQuotations) * 100))
      : 0;

  return (
    <AppShell
      title="Paket & Langganan"
      subtitle="Pantau status paket aktif, kuota pemakaian bulanan, dan kelola peningkatan paket."
    >
      <div className="max-w-4xl mx-auto space-y-6">
        <Link
          href="/settings"
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#cbd5e1] bg-white px-3 py-1.5 text-xs font-semibold text-[#334155] hover:bg-slate-50 hover:text-[#172033] transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Kembali ke Pengaturan</span>
        </Link>

        {msg && (
          <div
            role={msg.type === "error" ? "alert" : "status"}
            className={`p-4 rounded-lg flex items-center gap-3 text-sm ${
              msg.type === "success"
                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                : "bg-red-50 text-red-700 border border-red-200"
            }`}
          >
            {msg.type === "success" ? (
              <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
            ) : (
              <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
            )}
            <span>{msg.text}</span>
          </div>
        )}

        {loading ? (
          <div className="rounded-xl border border-slate-200 bg-white py-16 flex flex-col items-center justify-center gap-3 text-[#64748b]">
            <Loader2 className="w-7 h-7 animate-spin text-[#2563eb]" aria-hidden="true" />
            <p className="text-sm">Memuat data paket &amp; kuota langganan...</p>
          </div>
        ) : (
          <>
            {/* Status Card */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 pb-6 border-b border-slate-200">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="text-xl font-bold text-[#172033]">Status Paket Saat Ini</h2>
                    <span
                      className={`text-xs font-semibold px-2.5 py-1 rounded-md uppercase tracking-wider ${
                        isPremium
                          ? "bg-[#eff6ff] text-[#1d4ed8] border border-blue-200"
                          : "bg-slate-100 text-[#64748b] border border-slate-200"
                      }`}
                    >
                      {isPremium ? "Premium Unlimited" : "Free Plan"}
                    </span>
                  </div>
                  <p className="text-xs text-[#64748b]">
                    {isPremium
                      ? "Pembuatan invoice dan penawaran tanpa batas kuota bulanan serta fitur ekspor PDF."
                      : "Akun Free memiliki batas kuota 10 dokumen invoice dan 10 penawaran per bulan."}
                  </p>
                </div>

                <div className="shrink-0 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleUpgrade}
                    disabled={upgrading}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-50 text-white text-xs font-semibold transition"
                  >
                    {upgrading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        <span>Memproses...</span>
                      </>
                    ) : (
                      <span>{isPremium ? "Perpanjang (+30 Hari)" : "Tingkatkan ke Premium"}</span>
                    )}
                  </button>
                </div>
              </div>

              {/* Masa Aktif jika ada */}
              {sub?.activeUntil && (
                <div className="mt-4 flex items-center gap-2 text-xs text-[#1d4ed8]">
                  <Calendar className="w-4 h-4 text-[#2563eb]" aria-hidden="true" />
                  <span>
                    Masa aktif Premium berlaku hingga:{" "}
                    <strong>{new Date(sub.activeUntil).toLocaleDateString("id-ID", { dateStyle: "long" })}</strong>
                  </span>
                </div>
              )}

              {/* Progress Kuota */}
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Kuota Invoice */}
                <div className="p-4 rounded-lg bg-[#f8fafc] border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#334155] flex items-center gap-2">
                      <FileText className="w-4 h-4 text-[#2563eb]" aria-hidden="true" />
                      <span>Kuota Invoice Bulan Ini</span>
                    </span>
                    <span className="tabular-nums font-bold text-[#172033]">
                      {invoiceCount} / {isPremium ? "Tanpa Batas" : maxInvoices}
                    </span>
                  </div>
                  {!isPremium && (
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          invoicePercent >= 90
                            ? "bg-red-600"
                            : invoicePercent >= 70
                            ? "bg-amber-500"
                            : "bg-[#2563eb]"
                        }`}
                        style={{ width: `${invoicePercent}%` }}
                      />
                    </div>
                  )}
                  <p className="text-[11px] text-[#64748b]">
                    {isPremium
                      ? "Akses pembuatan invoice tanpa batasan kuota."
                      : `Tersisa ${Math.max(0, maxInvoices - invoiceCount)} invoice gratis bulan ini.`}
                  </p>
                </div>

                {/* Kuota Penawaran */}
                <div className="p-4 rounded-lg bg-[#f8fafc] border border-slate-200 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#334155] flex items-center gap-2">
                      <ScrollText className="w-4 h-4 text-[#2563eb]" aria-hidden="true" />
                      <span>Kuota Penawaran Bulan Ini</span>
                    </span>
                    <span className="tabular-nums font-bold text-[#172033]">
                      {quotationCount} / {isPremium ? "Tanpa Batas" : maxQuotations}
                    </span>
                  </div>
                  {!isPremium && (
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          quotationPercent >= 90
                            ? "bg-red-600"
                            : quotationPercent >= 70
                            ? "bg-amber-500"
                            : "bg-[#2563eb]"
                        }`}
                        style={{ width: `${quotationPercent}%` }}
                      />
                    </div>
                  )}
                  <p className="text-[11px] text-[#64748b]">
                    {isPremium
                      ? "Akses pembuatan penawaran tanpa batasan kuota."
                      : `Tersisa ${Math.max(0, maxQuotations - quotationCount)} penawaran gratis bulan ini.`}
                  </p>
                </div>
              </div>
            </div>

            {/* Komparasi Fitur & Paket */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              {/* Paket Free */}
              <div className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#64748b] uppercase tracking-wider">
                      Paket Dasar
                    </span>
                    {!isPremium && (
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-[#eff6ff] text-[#1d4ed8] border border-blue-200">
                        Paket Aktif Saat Ini
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-[#172033] mt-1">Starter Free</h3>
                  <div className="text-2xl font-bold text-[#172033] pt-2 tabular-nums">
                    Rp 0 <span className="text-xs font-normal text-[#64748b]">/ selamanya</span>
                  </div>

                  <ul className="space-y-2.5 text-xs text-[#334155] pt-4 mt-4 border-t border-slate-100">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                      <span>Maksimal 10 Invoice per bulan</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                      <span>Maksimal 10 Penawaran per bulan</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                      <span>Manajemen data pelanggan</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                      <span>Download PDF &amp; ringkasan laporan</span>
                    </li>
                  </ul>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <span className="block w-full py-2.5 px-4 rounded-lg text-center text-xs font-semibold bg-slate-100 text-[#64748b] border border-slate-200">
                    {!isPremium ? "Paket Anda Sedang Digunakan" : "Paket Dasar"}
                  </span>
                </div>
              </div>

              {/* Paket Premium */}
              <div className="rounded-xl border-2 border-[#2563eb] bg-white p-6 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#2563eb] uppercase tracking-wider">
                      Bisnis Bertumbuh
                    </span>
                    {isPremium && (
                      <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-md bg-[#eff6ff] text-[#1d4ed8] border border-blue-200">
                        Aktif
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-bold text-[#172033] mt-1">Premium Unlimited</h3>
                  <div className="text-2xl font-bold text-[#172033] pt-2 tabular-nums">
                    Rp 29.000 <span className="text-xs font-normal text-[#64748b]">/ bulan</span>
                  </div>

                  <ul className="space-y-2.5 text-xs text-[#334155] pt-4 mt-4 border-t border-slate-100">
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#2563eb] shrink-0" aria-hidden="true" />
                      <strong className="text-[#172033]">Invoice Tanpa Batas (Unlimited)</strong>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#2563eb] shrink-0" aria-hidden="true" />
                      <strong className="text-[#172033]">Penawaran Tanpa Batas (Unlimited)</strong>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#2563eb] shrink-0" aria-hidden="true" />
                      <span>Hapus batasan kuota bulanan</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-[#2563eb] shrink-0" aria-hidden="true" />
                      <span>Dukungan prioritas &amp; export laporan PDF</span>
                    </li>
                  </ul>
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={handleUpgrade}
                    disabled={upgrading}
                    className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-50 text-white font-semibold text-xs transition"
                  >
                    {upgrading ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                        <span>Memproses Langganan...</span>
                      </>
                    ) : (
                      <span>
                        {isPremium ? "Perpanjang Masa Aktif (+30 Hari)" : "Aktifkan Premium Sekarang (Rp 29.000)"}
                      </span>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* TABEL RINCIAN PERBANDINGAN FITUR LENGKAP */}
            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
              <div className="p-5 border-b border-slate-200">
                <h3 className="text-sm font-bold text-[#172033]">Rincian Perbandingan Fasilitas Paket</h3>
                <p className="text-xs text-[#64748b] mt-0.5">
                  Perbandingan fitur antara Starter Free dan Premium Unlimited.
                </p>
              </div>

              <div className="divide-y divide-slate-200 text-xs">
                <div className="grid grid-cols-3 bg-slate-50 p-3 font-semibold uppercase tracking-wider text-[#64748b]">
                  <div>Fitur Utama</div>
                  <div className="text-center">Starter Free</div>
                  <div className="text-center text-[#2563eb] font-bold">Premium Unlimited</div>
                </div>

                <div className="grid grid-cols-3 p-3.5 items-center">
                  <span className="font-medium text-[#172033]">Kuota Dokumen Invoice Bulanan</span>
                  <span className="text-center text-[#64748b]">10 dokumen</span>
                  <span className="text-center text-emerald-700 font-semibold">Tanpa Batas</span>
                </div>

                <div className="grid grid-cols-3 p-3.5 items-center">
                  <span className="font-medium text-[#172033]">Kuota Dokumen Penawaran Bulanan</span>
                  <span className="text-center text-[#64748b]">10 dokumen</span>
                  <span className="text-center text-emerald-700 font-semibold">Tanpa Batas</span>
                </div>

                <div className="grid grid-cols-3 p-3.5 items-center">
                  <span className="font-medium text-[#172033]">Cetak &amp; Unduh Dokumen PDF Resmi A4</span>
                  <span className="text-center text-emerald-700 font-semibold">Tersedia</span>
                  <span className="text-center text-emerald-700 font-semibold">Tersedia</span>
                </div>

                <div className="grid grid-cols-3 p-3.5 items-center">
                  <span className="font-medium text-[#172033]">Konversi Penawaran ke Invoice 1-Klik</span>
                  <span className="text-center text-emerald-700 font-semibold">Tersedia</span>
                  <span className="text-center text-emerald-700 font-semibold">Tersedia</span>
                </div>

                <div className="grid grid-cols-3 p-3.5 items-center">
                  <span className="font-medium text-[#172033]">Pencatatan Riwayat Pembayaran &amp; Piutang</span>
                  <span className="text-center text-emerald-700 font-semibold">Tersedia</span>
                  <span className="text-center text-emerald-700 font-semibold">Tersedia</span>
                </div>

                <div className="grid grid-cols-3 p-3.5 items-center">
                  <span className="font-medium text-[#172033]">Analisis Finansial &amp; Unduh Laporan PDF</span>
                  <span className="text-center text-[#64748b]">Dasar</span>
                  <span className="text-center text-[#2563eb] font-semibold">Lengkap &amp; Export PDF</span>
                </div>

                <div className="grid grid-cols-3 p-3.5 items-center">
                  <span className="font-medium text-[#172033]">Prioritas Dukungan Teknis</span>
                  <span className="text-center text-[#64748b]">Standar</span>
                  <span className="text-center text-[#2563eb] font-semibold">Prioritas Cepat</span>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
