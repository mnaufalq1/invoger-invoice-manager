"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Plus,
  AlertTriangle,
  FileText,
  Wallet,
  Clock,
  ScrollText,
  CheckCircle2,
} from "lucide-react";
import AppShell from "@/components/app-shell";

type DashboardStats = {
  invoiceCount: number;
  paidRevenue: number;
  unpaidCount: number;
  unpaidAmount: number;
  quotationCount: number;
};

type RecentInvoice = {
  id: string;
  documentNumber: string;
  customerName: string;
  status: string;
  total: number;
  dueDate: string | null;
};

type DashboardData = {
  name: string;
  email: string;
  profile: {
    businessName: string | null;
  } | null;
  subscription: {
    planCode?: string;
    status: string;
    plan: {
      name: string;
      code?: string;
      monthlyPrice: number;
    };
  } | null;
  quotaSummary?: {
    subscription: {
      planCode: string;
      planName: string;
      isPremium: boolean;
    };
    invoices: {
      used: number;
      limit: number | null;
      remaining: number | null;
      isLimitReached: boolean;
    };
    quotations: {
      used: number;
      limit: number | null;
      remaining: number | null;
      isLimitReached: boolean;
    };
  };
  stats?: DashboardStats;
  recentInvoices?: RecentInvoice[];
  unpaidInvoices?: RecentInvoice[];
};

export default function DashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const response = await fetch("/api/dashboard");

        if (response.status === 401) {
          router.push("/login");
          return;
        }

        if (!response.ok) {
          throw new Error("Gagal mengambil data dashboard.");
        }

        const result = await response.json();
        setData(result);
      } catch {
        setError("Tidak dapat memuat data. Silakan coba lagi.");
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, [router]);

  if (loading) {
    return (
      <AppShell
        title="Dashboard"
        subtitle="Ringkasan performa tagihan dan penawaran bisnis Anda."
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((idx) => (
            <div
              key={idx}
              className="h-32 rounded-xl border border-slate-200 bg-white p-5 animate-pulse"
            >
              <div className="h-4 w-20 rounded bg-slate-200" />
              <div className="mt-5 h-7 w-24 rounded bg-slate-200" />
              <div className="mt-3 h-3 w-32 rounded bg-slate-100" />
            </div>
          ))}
        </div>
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="h-64 rounded-xl border border-slate-200 bg-white animate-pulse" />
          <div className="h-64 rounded-xl border border-slate-200 bg-white animate-pulse" />
        </div>
      </AppShell>
    );
  }

  if (error || !data) {
    return (
      <AppShell title="Dashboard">
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
          {error || "Data dashboard tidak ditemukan."}
        </div>
      </AppShell>
    );
  }

  // Format nilai pendapatan riil
  const rawRevenue = data.stats?.paidRevenue || 0;
  let formattedRevenue = "Rp0";
  if (rawRevenue >= 1_000_000) {
    const jt = (rawRevenue / 1_000_000).toFixed(rawRevenue % 1_000_000 === 0 ? 0 : 1);
    formattedRevenue = `Rp${jt} jt`;
  } else if (rawRevenue > 0) {
    formattedRevenue = `Rp${rawRevenue.toLocaleString("id-ID")}`;
  }

  const rawUnpaidAmount = data.stats?.unpaidAmount || 0;
  let formattedUnpaidAmount = "Rp0";
  if (rawUnpaidAmount >= 1_000_000) {
    const jt = (rawUnpaidAmount / 1_000_000).toFixed(rawUnpaidAmount % 1_000_000 === 0 ? 0 : 1);
    formattedUnpaidAmount = `Rp${jt} jt`;
  } else if (rawUnpaidAmount > 0) {
    formattedUnpaidAmount = `Rp${rawUnpaidAmount.toLocaleString("id-ID")}`;
  }

  const hasRealInvoices = Boolean(data.recentInvoices && data.recentInvoices.length > 0);
  const totalInvoiceVal = data.stats?.invoiceCount ?? 0;
  const unpaidCountVal = data.stats?.unpaidCount ?? 0;
  const quotationCountVal = data.stats?.quotationCount ?? 0;

  return (
    <AppShell
      title="Dashboard"
      subtitle="Ringkasan performa tagihan dan penawaran bisnis Anda."
      action={
        <div className="flex items-center gap-3">
          <Link
            href="/invoices/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563eb] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1d4ed8]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Buat Invoice Baru</span>
          </Link>
        </div>
      }
    >
      {/* Alert Kuota Bulanan Habis */}
      {data.quotaSummary?.invoices?.isLimitReached && (
        <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-[#172033]">Batas Kuota Bulanan Tercapai</p>
              <p className="text-xs text-amber-800">
                Anda telah menggunakan 10/10 kuota invoice gratis untuk bulan ini. Upgrade ke Paket Premium untuk membuat invoice tanpa batas.
              </p>
            </div>
          </div>
          <Link
            href="/settings/subscription"
            className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] text-white font-semibold text-xs px-4 py-2 transition"
          >
            Upgrade ke Premium
          </Link>
        </div>
      )}

      {/* 4 Kartu Metrik Ringkasan (Real Data) */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: Total Invoice */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <FileText className="h-5 w-5 text-[#2563eb]" aria-hidden="true" />
            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-[#eff6ff] text-[#1d4ed8]">
              Dokumen
            </span>
          </div>
          <div className="mt-4">
            <p className="text-xs font-medium text-[#64748b]">Total Invoice</p>
            <p className="mt-1 text-3xl font-bold tracking-tight text-[#172033] tabular-nums">
              {totalInvoiceVal}
            </p>
            <p className="mt-1.5 text-xs text-[#64748b]">Semua tagihan dibuat</p>
          </div>
        </div>

        {/* Card 2: Pendapatan Riil */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <Wallet className="h-5 w-5 text-emerald-600" aria-hidden="true" />
            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800">
              Diterima
            </span>
          </div>
          <div className="mt-4">
            <p className="text-xs font-medium text-[#64748b]">Pendapatan Riil</p>
            <p className="mt-1 text-3xl font-bold tracking-tight text-[#172033] tabular-nums">
              {formattedRevenue}
            </p>
            <p className="mt-1.5 text-xs text-emerald-700">Pembayaran lunas tercatat</p>
          </div>
        </div>

        {/* Card 3: Belum Dibayar */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <Clock className="h-5 w-5 text-amber-600" aria-hidden="true" />
            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-amber-50 text-amber-800">
              Pending
            </span>
          </div>
          <div className="mt-4">
            <p className="text-xs font-medium text-[#64748b]">Belum Dibayar</p>
            <p className="mt-1 text-3xl font-bold tracking-tight text-amber-700 tabular-nums">
              {unpaidCountVal}
            </p>
            <p className="mt-1.5 text-xs text-[#64748b]">
              {rawUnpaidAmount > 0 ? `Total: ${formattedUnpaidAmount}` : "Semua tagihan lunas"}
            </p>
          </div>
        </div>

        {/* Card 4: Penawaran Harga */}
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <ScrollText className="h-5 w-5 text-[#2563eb]" aria-hidden="true" />
            <span className="text-xs font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-[#334155]">
              Estimasi
            </span>
          </div>
          <div className="mt-4">
            <p className="text-xs font-medium text-[#64748b]">Penawaran Dibuat</p>
            <p className="mt-1 text-3xl font-bold tracking-tight text-[#172033] tabular-nums">
              {quotationCountVal}
            </p>
            <p className="mt-1.5 text-xs text-[#64748b]">Proposal penawaran harga</p>
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Kolom 1: Invoice Terbaru */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-bold text-[#172033]">Invoice Terbaru</h2>
            {hasRealInvoices && (
              <Link
                href="/invoices"
                className="text-xs font-semibold text-[#2563eb] hover:text-[#1d4ed8]"
              >
                Lihat Semua
              </Link>
            )}
          </div>

          {!hasRealInvoices ? (
            <div className="py-12 text-center border border-dashed border-slate-200 rounded-lg">
              <div className="flex justify-center mb-2">
                <FileText className="w-10 h-10 text-slate-300" aria-hidden="true" />
              </div>
              <p className="mt-2 text-sm font-semibold text-[#172033]">Belum ada invoice dibuat</p>
              <p className="mt-1 text-xs text-[#64748b] max-w-xs mx-auto">
                Mulai buat invoice pertama Anda untuk menagih pelanggan secara profesional.
              </p>
              <Link
                href="/invoices/new"
                className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-[#2563eb] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1d4ed8] transition"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Buat Invoice Baru</span>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.recentInvoices?.map((inv) => {
                let badgeColor = "bg-amber-50 border-amber-200 text-amber-800";
                let badgeLabel = "Menunggu";

                if (inv.status === "PAID") {
                  badgeColor = "bg-emerald-50 border-emerald-200 text-emerald-800";
                  badgeLabel = "Lunas";
                } else if (inv.status === "OVERDUE") {
                  badgeColor = "bg-red-50 border-red-200 text-red-800";
                  badgeLabel = "Jatuh Tempo";
                } else if (inv.status === "CANCELLED") {
                  badgeColor = "bg-slate-100 border-slate-200 text-[#64748b]";
                  badgeLabel = "Dibatalkan";
                }

                return (
                  <Link
                    key={inv.id}
                    href={`/invoices/${inv.id}`}
                    className="flex items-center justify-between py-3.5 first:pt-1 last:pb-1 rounded-lg px-2.5 -mx-2.5 hover:bg-slate-50 transition group"
                  >
                    <div>
                      <p className="font-semibold text-sm text-[#172033] group-hover:text-[#2563eb] transition">
                        {inv.documentNumber}
                      </p>
                      <p className="mt-0.5 text-xs text-[#64748b]">{inv.customerName}</p>
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-bold text-[#172033] tabular-nums">
                        Rp{inv.total.toLocaleString("id-ID")}
                      </p>
                      <div className="mt-1">
                        <span
                          className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${badgeColor}`}
                        >
                          {badgeLabel}
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* Kolom 2: Menunggu Pembayaran / Tindakan Penagihan */}
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-bold text-[#172033]">Menunggu Pembayaran</h2>
            {data.unpaidInvoices && data.unpaidInvoices.length > 0 && (
              <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-amber-50 text-amber-800 border border-amber-200">
                {data.unpaidInvoices.length} Perlu Ditagih
              </span>
            )}
          </div>

          {!data.unpaidInvoices || data.unpaidInvoices.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-slate-200 rounded-lg">
              <div className="flex justify-center mb-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-600/60" aria-hidden="true" />
              </div>
              <p className="mt-2 text-sm font-semibold text-[#172033]">Tidak ada tagihan tertunggak</p>
              <p className="mt-1 text-xs text-[#64748b] max-w-xs mx-auto">
                Semua invoice telah terbayar lunas atau belum ada invoice terbit.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {data.unpaidInvoices.map((inv) => {
                const dueDateStr = inv.dueDate
                  ? new Date(inv.dueDate).toLocaleDateString("id-ID", {
                      day: "numeric",
                      month: "short",
                    })
                  : null;

                return (
                  <Link
                    key={inv.id}
                    href={`/invoices/${inv.id}`}
                    className="flex items-center justify-between py-3.5 first:pt-1 last:pb-1 rounded-lg px-2.5 -mx-2.5 hover:bg-slate-50 transition group"
                  >
                    <div>
                      <p className="font-semibold text-sm text-[#172033] group-hover:text-[#2563eb] transition">
                        {inv.documentNumber}
                      </p>
                      <p className="mt-0.5 text-xs text-[#64748b]">{inv.customerName}</p>
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-bold text-amber-700 tabular-nums">
                        Rp{inv.total.toLocaleString("id-ID")}
                      </p>
                      {dueDateStr && (
                        <p className="mt-0.5 text-[11px] text-[#64748b]">
                          Jatuh tempo: {dueDateStr}
                        </p>
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
