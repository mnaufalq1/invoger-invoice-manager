"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Plus, AlertTriangle, ScrollText } from "lucide-react";
import { toast } from "sonner";
import AppShell from "@/components/app-shell";

type Customer = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
};

type ConvertedInvoice = {
  id: string;
  documentNumber: string;
};

type Quotation = {
  id: string;
  documentNumber: string;
  type: string;
  status: "DRAFT" | "SENT" | "ACCEPTED" | "REJECTED" | "CANCELLED";
  issueDate: string;
  dueDate: string | null;
  total: number | string;
  customer: Customer;
  convertedTo: ConvertedInvoice | null;
  createdAt: string;
};

type QuotaInfo = {
  planCode: string;
  quotationLimit: number | null;
  usedThisMonth: number;
  isLimitReached: boolean;
};

const STATUS_LABELS: Record<string, { label: string; className: string }> = {
  DRAFT: { label: "Draft", className: "bg-slate-100 border-slate-200 text-[#475569]" },
  SENT: { label: "Terkirim", className: "bg-[#eff6ff] border-blue-200 text-[#1d4ed8]" },
  ACCEPTED: { label: "Disetujui", className: "bg-emerald-50 border-emerald-200 text-emerald-800" },
  REJECTED: { label: "Ditolak", className: "bg-red-50 border-red-200 text-red-800" },
  CANCELLED: { label: "Dibatalkan", className: "bg-slate-100 border-slate-200 text-[#64748b]" },
};

export default function QuotationsPage() {
  const router = useRouter();
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [quota, setQuota] = useState<QuotaInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadQuotations = useCallback(
    async (search = "", status = "ALL") => {
      try {
        const params = new URLSearchParams();
        if (search) params.append("search", search);
        if (status !== "ALL") params.append("status", status);

        const url = params.toString() ? `/api/quotations?${params.toString()}` : "/api/quotations";
        const res = await fetch(url);

        if (res.status === 401) {
          router.push("/login");
          return;
        }

        if (!res.ok) {
          throw new Error("Gagal mengambil data penawaran.");
        }

        const data = await res.json();
        setQuotations(data.quotations || []);
        if (data.quota) {
          setQuota(data.quota);
        }
      } catch {
        toast.error("Tidak dapat memuat daftar penawaran. Silakan coba lagi.");
      } finally {
        setLoading(false);
      }
    },
    [router]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadQuotations();
    }, 0);
    return () => {
      clearTimeout(timer);
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    };
  }, [loadQuotations]);

  function handleSearchChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;
    setSearchTerm(val);
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => {
      void loadQuotations(val, selectedStatus);
    }, 250);
  }

  function handleStatusFilter(status: string) {
    setSelectedStatus(status);
    void loadQuotations(searchTerm, status);
  }

  const statuses = [
    { key: "ALL", label: "Semua" },
    { key: "DRAFT", label: "Draft" },
    { key: "SENT", label: "Terkirim" },
    { key: "ACCEPTED", label: "Disetujui" },
    { key: "REJECTED", label: "Ditolak" },
    { key: "CANCELLED", label: "Dibatalkan" },
  ];

  return (
    <AppShell
      title="Penawaran"
      subtitle="Buat estimasi biaya formal dan konversi langsung menjadi invoice saat disetujui."
      action={
        <Link
          href="/quotations/new"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563eb] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1d4ed8]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Buat Penawaran Baru</span>
        </Link>
      }
    >
      {/* Banner Peringatan Kuota Free Tercapai */}
      {quota?.isLimitReached && (
        <div className="mb-6 flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-sm font-bold text-[#172033]">
                Batas Kuota Bulanan Paket Free Telah Tercapai
              </h2>
              <p className="mt-0.5 text-xs text-amber-900">
                Anda telah menggunakan seluruh kuota ({quota.usedThisMonth}/{quota.quotationLimit} penawaran) bulan ini. Upgrade ke Premium untuk membuat penawaran tanpa batas.
              </p>
            </div>
          </div>
          <Link
            href="/settings/subscription"
            className="self-start sm:self-auto shrink-0 rounded-lg bg-[#2563eb] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1d4ed8] transition"
          >
            Upgrade Paket
          </Link>
        </div>
      )}

      {/* Info Kuota jika Free belum tercapai */}
      {quota && quota.planCode === "FREE" && !quota.isLimitReached && quota.quotationLimit !== null && (
        <div className="mb-6 flex items-center justify-between rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs text-[#64748b]">
          <span>
            Kuota penawaran bulan ini:{" "}
            <strong className="text-[#172033]">{quota.usedThisMonth}</strong> / {quota.quotationLimit}
          </span>
          <span>Sisa kuota: {Math.max(0, quota.quotationLimit - quota.usedThisMonth)}</span>
        </div>
      )}

      {/* Action Bar Search */}
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-md">
          <label htmlFor="quotation-search" className="sr-only">
            Cari penawaran
          </label>
          <input
            id="quotation-search"
            type="text"
            placeholder="Cari nomor penawaran atau pelanggan..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="w-full rounded-lg border border-[#cbd5e1] bg-white px-4 py-2.5 text-sm text-[#172033] outline-none transition placeholder-[#94a3b8] focus:border-[#2563eb] focus:ring-4 focus:ring-[#dbeafe]"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                void loadQuotations("", selectedStatus);
              }}
              className="absolute right-3 top-2.5 text-xs font-medium text-[#64748b] hover:text-[#172033]"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Status Tabs */}
      <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Filter status penawaran">
        {statuses.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={selectedStatus === tab.key}
            onClick={() => handleStatusFilter(tab.key)}
            className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
              selectedStatus === tab.key
                ? "bg-[#2563eb] text-white"
                : "border border-slate-200 bg-white text-[#64748b] hover:bg-slate-50 hover:text-[#172033]"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content Table */}
      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-[#64748b]">
          Memuat daftar penawaran...
        </div>
      ) : quotations.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <div className="flex justify-center mb-3">
            <ScrollText className="w-11 h-11 text-slate-300" aria-hidden="true" />
          </div>
          <h2 className="mt-2 text-lg font-bold text-[#172033]">
            {searchTerm || selectedStatus !== "ALL"
              ? "Tidak ada penawaran yang sesuai"
              : "Belum ada penawaran"}
          </h2>
          <p className="mt-1 text-sm text-[#64748b]">
            {searchTerm || selectedStatus !== "ALL"
              ? "Silakan coba ubah filter atau kata kunci pencarian."
              : "Buat penawaran harga pertama Anda dan konversikan menjadi invoice dengan 1 klik ketika disetujui klien."}
          </p>
          {!searchTerm && selectedStatus === "ALL" && (
            <Link
              href="/quotations/new"
              className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-[#2563eb] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1d4ed8] transition"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Buat Penawaran Pertama</span>
            </Link>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-[#64748b]">
                <tr>
                  <th className="px-6 py-3.5">Nomor Penawaran</th>
                  <th className="px-6 py-3.5">Pelanggan</th>
                  <th className="px-6 py-3.5">Tanggal</th>
                  <th className="px-6 py-3.5 text-right">Total Penawaran</th>
                  <th className="px-6 py-3.5">Status</th>
                  <th className="px-6 py-3.5">Konversi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {quotations.map((quo) => {
                  const statusInfo = STATUS_LABELS[quo.status] || {
                    label: quo.status,
                    className: "bg-slate-100 border-slate-200 text-[#64748b]",
                  };

                  const formattedTotal = Number(quo.total).toLocaleString("id-ID");
                  const issueDateStr = new Date(quo.issueDate).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  });
                  const dueDateStr = quo.dueDate
                    ? new Date(quo.dueDate).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })
                    : null;

                  return (
                    <tr key={quo.id} className="hover:bg-slate-50 transition">
                      <td className="px-6 py-4">
                        <Link
                          href={`/quotations/${quo.id}`}
                          className="font-semibold text-[#2563eb] hover:text-[#1d4ed8] hover:underline"
                        >
                          {quo.documentNumber}
                        </Link>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-semibold text-[#172033]">{quo.customer.name}</div>
                        {quo.customer.email && (
                          <div className="text-xs text-[#64748b]">{quo.customer.email}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-[#334155]">
                        <div>{issueDateStr}</div>
                        {dueDateStr && (
                          <div className="text-xs text-[#64748b]">Berlaku s/d: {dueDateStr}</div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right font-bold text-[#172033] tabular-nums">
                        Rp{formattedTotal}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold ${statusInfo.className}`}
                        >
                          {statusInfo.label}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {quo.convertedTo ? (
                          <Link
                            href={`/invoices/${quo.convertedTo.id}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 underline"
                          >
                            <span>Invoice #{quo.convertedTo.documentNumber}</span>
                          </Link>
                        ) : (
                          <span className="text-xs text-[#64748b]">Belum dikonversi</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AppShell>
  );
}
