"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  TrendingUp,
  Clock,
  AlertCircle,
  Calendar,
  Users,
  CreditCard,
  FileCheck,
  Download,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import AppShell from "@/components/app-shell";
import { exportToPdf } from "@/lib/pdf";

type ReportData = {
  period: string;
  summary: {
    totalRevenue: number;
    totalGrossInvoiced: number;
    totalOutstanding: number;
    totalOverdue: number;
    totalInvoices: number;
    totalQuotations: number;
    acceptedQuotations: number;
    totalQuotationValue: number;
    conversionRate: number;
  };
  statusDistribution: Record<string, { count: number; total: number }>;
  topCustomers: Array<{
    id: string;
    name: string;
    totalInvoiced: number;
    totalPaid: number;
    invoiceCount: number;
  }>;
  recentPayments: Array<{
    id: string;
    amount: number;
    paymentDate: string;
    paymentMethod: string;
    reference: string | null;
    invoiceNumber: string;
    customerName: string;
  }>;
};

const PERIOD_LABELS: Record<string, string> = {
  this_month: "Bulan Ini",
  last_3_months: "3 Bulan Terakhir",
  this_year: "Tahun Ini",
  all: "Semua Waktu",
};

const STATUS_LABELS: Record<string, { label: string; color: string; barColor: string }> = {
  PAID: { label: "Lunas", color: "text-emerald-700", barColor: "bg-emerald-600" },
  SENT: { label: "Terkirim", color: "text-[#2563eb]", barColor: "bg-[#2563eb]" },
  DRAFT: { label: "Draft", color: "text-[#64748b]", barColor: "bg-slate-400" },
  OVERDUE: { label: "Jatuh Tempo", color: "text-amber-700", barColor: "bg-amber-500" },
  CANCELLED: { label: "Dibatalkan", color: "text-[#64748b]", barColor: "bg-slate-300" },
};

function formatRupiah(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function ReportsPage() {
  const router = useRouter();
  const [period, setPeriod] = useState<string>("this_month");
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);

  const loadReport = useCallback(
    async (selectedPeriod = period) => {
      setLoading(true);
      try {
        const res = await fetch(`/api/reports?period=${selectedPeriod}`);
        if (res.status === 401) {
          router.push("/login");
          return;
        }
        if (!res.ok) throw new Error("Gagal mengambil data laporan.");
        const result = await res.json();
        setData(result);
      } catch {
        toast.error("Gagal memuat laporan finansial.");
      } finally {
        setLoading(false);
      }
    },
    [period, router]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadReport();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadReport]);

  function handlePeriodChange(newPeriod: string) {
    setPeriod(newPeriod);
  }

  async function handleDownloadPdf() {
    const el = document.getElementById("printable-report");
    if (!el) return;
    setIsExporting(true);
    try {
      await exportToPdf(el, `Laporan-Bisnis-${period}`);
      toast.success("Laporan berhasil diunduh dalam format PDF.");
    } catch (err) {
      console.error(err);
      toast.error("Gagal mengunduh laporan PDF.");
    } finally {
      setIsExporting(false);
    }
  }

  const s = data?.summary;
  const totalInvoices = s?.totalInvoices || 0;

  return (
    <AppShell
      title="Laporan Bisnis"
      subtitle="Analisis performa omzet kas masuk, tagihan piutang, dan efektivitas penawaran."
      action={
        <div className="flex flex-wrap items-center gap-2.5 print:hidden">
          {/* Filter Periode */}
          <div className="flex flex-wrap items-center rounded-lg border border-slate-200 bg-white p-1">
            {Object.entries(PERIOD_LABELS).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => handlePeriodChange(key)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                  period === key
                    ? "bg-[#2563eb] text-white"
                    : "text-[#64748b] hover:text-[#172033]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Tombol Cetak / Simpan PDF */}
          <button
            type="button"
            onClick={handleDownloadPdf}
            disabled={isExporting}
            className="inline-flex items-center gap-2 rounded-lg border border-[#cbd5e1] bg-white hover:bg-slate-50 disabled:opacity-50 px-3.5 py-2 text-xs font-semibold text-[#172033] transition-colors"
          >
            {isExporting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin text-[#2563eb]" aria-hidden="true" />
                <span>Menyimpan PDF...</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5 text-[#2563eb]" aria-hidden="true" />
                <span>Unduh PDF</span>
              </>
            )}
          </button>
        </div>
      }
    >
      <div id="printable-report" className="space-y-6">
        {/* KPI CARDS */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-28 rounded-xl bg-white border border-slate-200 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: Omzet Terbayar */}
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#64748b]">
                  Omzet Kas Masuk
                </span>
                <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700">
                  <TrendingUp className="w-4 h-4" aria-hidden="true" />
                </div>
              </div>
              <p className="text-2xl font-bold text-[#172033] mt-3 tabular-nums">
                {formatRupiah(s?.totalRevenue || 0)}
              </p>
              <p className="text-xs text-[#64748b] mt-1 tabular-nums">
                Dari {formatRupiah(s?.totalGrossInvoiced || 0)} total invoice
              </p>
            </div>

            {/* Card 2: Piutang / Menunggu Pembayaran */}
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#64748b]">
                  Menunggu Pelunasan
                </span>
                <div className="p-2 rounded-lg bg-amber-50 text-amber-700">
                  <Clock className="w-4 h-4" aria-hidden="true" />
                </div>
              </div>
              <p className="text-2xl font-bold text-amber-700 mt-3 tabular-nums">
                {formatRupiah(s?.totalOutstanding || 0)}
              </p>
              <p className="text-xs text-[#64748b] mt-1">
                Sisa saldo tagihan aktif
              </p>
            </div>

            {/* Card 3: Tagihan Jatuh Tempo */}
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#64748b]">
                  Jatuh Tempo (Overdue)
                </span>
                <div className="p-2 rounded-lg bg-red-50 text-red-700">
                  <AlertCircle className="w-4 h-4" aria-hidden="true" />
                </div>
              </div>
              <p className="text-2xl font-bold text-red-700 mt-3 tabular-nums">
                {formatRupiah(s?.totalOverdue || 0)}
              </p>
              <p className="text-xs text-[#64748b] mt-1">
                Perlu tindak lanjut penagihan
              </p>
            </div>

            {/* Card 4: Konversi Quotation */}
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-[#64748b]">
                  Konversi Penawaran
                </span>
                <div className="p-2 rounded-lg bg-[#eff6ff] text-[#2563eb]">
                  <FileCheck className="w-4 h-4" aria-hidden="true" />
                </div>
              </div>
              <p className="text-2xl font-bold text-[#2563eb] mt-3 tabular-nums">
                {s?.conversionRate ?? 0}%
              </p>
              <p className="text-xs text-[#64748b] mt-1">
                {s?.acceptedQuotations ?? 0} dari {s?.totalQuotations ?? 0} penawaran disetujui
              </p>
            </div>
          </div>
        )}

        {/* SECTION 2: BREAKDOWN & TOP CUSTOMERS */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Distribusi Status Invoice */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-bold text-[#172033] flex items-center gap-2 mb-4">
              <Calendar className="w-4 h-4 text-[#2563eb]" aria-hidden="true" />
              <span>Rekapitulasi Status Invoice ({PERIOD_LABELS[period]})</span>
            </h2>

            {loading ? (
              <div className="space-y-4 py-4 animate-pulse">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-6 bg-slate-100 rounded" />
                ))}
              </div>
            ) : totalInvoices === 0 ? (
              <div className="py-12 text-center text-[#64748b] text-xs">
                Belum ada data invoice pada periode ini.
              </div>
            ) : (
              <div className="space-y-4">
                {Object.entries(STATUS_LABELS).map(([key, config]) => {
                  const stat = data?.statusDistribution?.[key] || { count: 0, total: 0 };
                  const percentage = totalInvoices > 0 ? Math.round((stat.count / totalInvoices) * 100) : 0;

                  return (
                    <div key={key} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className={`font-semibold ${config.color}`}>
                          {config.label} ({stat.count})
                        </span>
                        <div className="flex items-center gap-2">
                          <span className="text-[#172033] font-bold tabular-nums">
                            {formatRupiah(stat.total)}
                          </span>
                          <span className="text-[#64748b] text-[11px] w-8 text-right tabular-nums">
                            {percentage}%
                          </span>
                        </div>
                      </div>
                      <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all ${config.barColor}`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Top 5 Pelanggan Teratas */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-bold text-[#172033] flex items-center gap-2 mb-4">
              <Users className="w-4 h-4 text-[#2563eb]" aria-hidden="true" />
              <span>Pelanggan Teratas Berdasarkan Omzet</span>
            </h2>

            {loading ? (
              <div className="space-y-3 py-4 animate-pulse">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-10 bg-slate-100 rounded-lg" />
                ))}
              </div>
            ) : (data?.topCustomers || []).length === 0 ? (
              <div className="py-12 text-center text-[#64748b] text-xs">
                Belum ada transaksi pelanggan pada periode ini.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {data?.topCustomers.map((c, idx) => (
                  <div key={c.id} className="py-3 flex items-center justify-between first:pt-0 last:pb-0">
                    <div className="flex items-center gap-3">
                      <div className="w-7 h-7 rounded-lg bg-slate-100 flex items-center justify-center text-xs font-bold text-[#334155]">
                        {idx + 1}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#172033]">{c.name}</p>
                        <p className="text-[11px] text-[#64748b]">
                          {c.invoiceCount} transaksi tagihan
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-emerald-700 tabular-nums">
                        {formatRupiah(c.totalPaid)}
                      </p>
                      <p className="text-[10px] text-[#64748b] tabular-nums">
                        Total {formatRupiah(c.totalInvoiced)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* SECTION 3: RIWAYAT PEMBAYARAN TERBARU */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-[#172033] flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-emerald-600" aria-hidden="true" />
              <span>Riwayat Penerimaan Pembayaran Terbaru</span>
            </h2>
            <span className="text-xs text-[#64748b]">
              Maks. 10 transaksi terakhir
            </span>
          </div>

          {loading ? (
            <div className="py-8 text-center text-[#64748b] text-xs">Memuat data pembayaran...</div>
          ) : (data?.recentPayments || []).length === 0 ? (
            <div className="py-8 text-center text-[#64748b] text-xs">
              Belum ada catatan pembayaran yang diterima pada periode ini.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-[#64748b]">
                    <th className="pb-3 font-semibold">Tanggal</th>
                    <th className="pb-3 font-semibold">No. Invoice</th>
                    <th className="pb-3 font-semibold">Pelanggan</th>
                    <th className="pb-3 font-semibold">Metode</th>
                    <th className="pb-3 font-semibold text-right">Jumlah Dibayar</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[#334155]">
                  {data?.recentPayments.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="py-3 text-[#64748b]">
                        {new Date(p.paymentDate).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="py-3 font-mono font-medium text-[#2563eb]">
                        {p.invoiceNumber}
                      </td>
                      <td className="py-3 font-medium text-[#172033]">{p.customerName}</td>
                      <td className="py-3 text-[#64748b]">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-[10px] font-medium text-[#334155]">
                          {p.paymentMethod.replace("_", " ")}
                        </span>
                      </td>
                      <td className="py-3 text-right font-bold text-emerald-700 tabular-nums">
                        {formatRupiah(p.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
