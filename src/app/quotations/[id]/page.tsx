"use client";

import { Suspense, useCallback, useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Printer, Zap, Edit, Check, Trash2 } from "lucide-react";
import { toast } from "sonner";
import AppShell from "@/components/app-shell";

type DocumentItem = {
  id: string;
  description: string;
  quantity: number | string;
  unit: string;
  unitPrice: number | string;
  lineTotal: number | string;
};

type Customer = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
};

type ConvertedInvoice = {
  id: string;
  documentNumber: string;
  status: string;
};

type Quotation = {
  id: string;
  documentNumber: string;
  status: "DRAFT" | "SENT" | "ACCEPTED" | "REJECTED" | "CANCELLED";
  issueDate: string;
  dueDate: string | null;
  currency: string;
  subtotal: number | string;
  discountAmount: number | string;
  taxAmount: number | string;
  total: number | string;
  notes: string | null;
  terms: string | null;
  customer: Customer;
  items: DocumentItem[];
  convertedTo: ConvertedInvoice | null;
};

type Profile = {
  businessName: string | null;
  businessEmail: string | null;
  businessPhone: string | null;
  businessAddress: string | null;
  taxNumber: string | null;
};

const STATUS_LABELS: Record<string, { label: string; className: string }> = {
  DRAFT: { label: "Draft", className: "bg-slate-100 border-slate-200 text-[#475569]" },
  SENT: { label: "Terkirim", className: "bg-[#eff6ff] border-blue-200 text-[#1d4ed8]" },
  ACCEPTED: { label: "Disetujui", className: "bg-emerald-50 border-emerald-200 text-emerald-800" },
  REJECTED: { label: "Ditolak", className: "bg-red-50 border-red-200 text-red-800" },
  CANCELLED: { label: "Dibatalkan", className: "bg-slate-100 border-slate-200 text-[#64748b]" },
};

function QuotationDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [quotation, setQuotation] = useState<Quotation | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [converting, setConverting] = useState(false);

  // Modal delete
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [quoRes, profRes] = await Promise.all([
        fetch(`/api/quotations/${id}`),
        fetch("/api/settings/profile"),
      ]);

      if (quoRes.status === 401) {
        router.push("/login");
        return;
      }

      if (!quoRes.ok) {
        throw new Error("Gagal mengambil data penawaran.");
      }

      const quoData = await quoRes.json();
      setQuotation(quoData.quotation);

      if (profRes.ok) {
        const profData = await profRes.json();
        setProfile(profData.profile);
      }
    } catch {
      toast.error("Tidak dapat memuat rincian penawaran.");
    } finally {
      setLoading(false);
    }
  }, [id, router]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadData]);

  async function handleStatusChange(newStatus: string) {
    if (!quotation) return;
    setUpdating(true);

    try {
      const res = await fetch(`/api/quotations/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Gagal memperbarui status.");
      }

      setQuotation(data.quotation);
      toast.success(`Status berhasil diubah menjadi ${STATUS_LABELS[newStatus]?.label || newStatus}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setUpdating(false);
    }
  }

  async function handleConvertToInvoice() {
    if (converting) return;
    setConverting(true);

    try {
      const res = await fetch(`/api/quotations/${id}/convert`, {
        method: "POST",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Gagal mengonversi penawaran ke invoice.");
      }

      toast.success("Penawaran berhasil dikonversi menjadi Invoice!");
      router.push(`/invoices/${data.invoice.id}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Terjadi kesalahan saat konversi.");
      setConverting(false);
    }
  }

  async function handleDelete() {
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/quotations/${id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Gagal menghapus penawaran.");
      }

      toast.success("Penawaran berhasil dihapus.");
      router.push("/quotations");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal menghapus penawaran.");
      setConfirmDelete(false);
    } finally {
      setIsDeleting(false);
    }
  }

  if (loading) {
    return (
      <AppShell>
        <div className="flex min-h-[50vh] items-center justify-center text-zinc-500">
          Memuat penawaran...
        </div>
      </AppShell>
    );
  }

  if (!quotation) {
    return (
      <AppShell>
        <div className="flex min-h-[50vh] flex-col items-center justify-center">
          <p className="text-zinc-400">Penawaran tidak ditemukan atau telah dihapus.</p>
          <Link
            href="/quotations"
            className="mt-4 rounded-xl bg-purple-600 px-4 py-2 text-sm font-semibold text-white"
          >
            Kembali ke Daftar Penawaran
          </Link>
        </div>
      </AppShell>
    );
  }

  const statusInfo = STATUS_LABELS[quotation.status] || {
    label: quotation.status,
    className: "bg-slate-100 border-slate-200 text-[#64748b]",
  };

  const formattedIssueDate = new Date(quotation.issueDate).toLocaleDateString(
    "id-ID",
    { day: "numeric", month: "long", year: "numeric" }
  );

  const formattedDueDate = quotation.dueDate
    ? new Date(quotation.dueDate).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;

  return (
    <AppShell
      title={`Penawaran #${quotation.documentNumber}`}
      subtitle={`Diterbitkan ${formattedIssueDate}`}
      action={
        <div className="flex items-center gap-2">
          <span
            className={`rounded-md border px-3 py-1 text-xs font-semibold ${statusInfo.className}`}
          >
            {statusInfo.label}
          </span>
        </div>
      }
    >
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Tombol Kembali di Kiri Atas */}
        <div>
          <Link
            href="/quotations"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#cbd5e1] bg-white px-3 py-1.5 text-xs font-semibold text-[#334155] hover:bg-slate-50 hover:text-[#172033] transition"
          >
            <span>&larr; Kembali ke Penawaran</span>
          </Link>
        </div>

        {/* Paper Quotation Box */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-10">
          {/* Header penawaran: Pengirim vs Penerima */}
          <div className="flex flex-col gap-8 sm:flex-row sm:justify-between border-b border-slate-200 pb-8">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#2563eb]">
                Pemberi Penawaran
              </span>
              <h2 className="mt-1 text-xl font-bold text-[#172033]">
                {profile?.businessName || "Bisnis Saya"}
              </h2>
              {profile?.businessAddress && (
                <p className="mt-1 text-xs text-[#64748b] whitespace-pre-line">
                  {profile.businessAddress}
                </p>
              )}
              {profile?.businessEmail && (
                <p className="mt-0.5 text-xs text-[#64748b]">
                  Email: {profile.businessEmail}
                </p>
              )}
              {profile?.businessPhone && (
                <p className="mt-0.5 text-xs text-[#64748b]">
                  Telp: {profile.businessPhone}
                </p>
              )}
              {profile?.taxNumber && (
                <p className="mt-0.5 text-xs text-[#64748b]">
                  NPWP: {profile.taxNumber}
                </p>
              )}
            </div>

            <div className="sm:text-right">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#64748b]">
                Ditujukan Kepada
              </span>
              <h3 className="mt-1 text-lg font-bold text-[#172033]">
                {quotation.customer.name}
              </h3>
              {invoiceAddress(quotation.customer.address)}
              {quotation.customer.email && (
                <p className="mt-0.5 text-xs text-[#64748b]">
                  Email: {quotation.customer.email}
                </p>
              )}
              {quotation.customer.phone && (
                <p className="mt-0.5 text-xs text-[#64748b]">
                  Telp: {quotation.customer.phone}
                </p>
              )}
            </div>
          </div>

          {/* Info Tanggal & Nomor */}
          <div className="grid grid-cols-2 gap-4 py-6 sm:grid-cols-4 border-b border-slate-200 text-xs">
            <div>
              <span className="font-medium text-[#64748b]">Nomor Penawaran</span>
              <p className="mt-1 font-bold text-[#172033] text-sm">
                {quotation.documentNumber}
              </p>
            </div>
            <div>
              <span className="font-medium text-[#64748b]">Tanggal Terbit</span>
              <p className="mt-1 font-semibold text-[#172033]">
                {formattedIssueDate}
              </p>
            </div>
            <div>
              <span className="font-medium text-[#64748b]">Masa Berlaku</span>
              <p className="mt-1 font-semibold text-[#172033]">
                {formattedDueDate || "-"}
              </p>
            </div>
            <div>
              <span className="font-medium text-[#64748b]">Status Penawaran</span>
              <div className="mt-1">
                <span
                  className={`inline-flex rounded-md border px-2.5 py-0.5 text-[11px] font-semibold ${statusInfo.className}`}
                >
                  {statusInfo.label}
                </span>
              </div>
            </div>
          </div>

          {/* Tabel Item Transaksi */}
          <div className="py-6 overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-[#64748b]">
                  <th className="py-3 font-semibold">Deskripsi</th>
                  <th className="py-3 text-right font-semibold">Qty</th>
                  <th className="py-3 text-right font-semibold">Harga Satuan</th>
                  <th className="py-3 text-right font-semibold">Estimasi Biaya</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[#334155]">
                {quotation.items.map((item) => (
                  <tr key={item.id}>
                    <td className="py-3.5">
                      <div className="font-medium text-[#172033]">{item.description}</div>
                      <div className="text-[11px] text-[#64748b]">{item.unit}</div>
                    </td>
                    <td className="py-3.5 text-right tabular-nums">
                      {Number(item.quantity).toLocaleString("id-ID")}
                    </td>
                    <td className="py-3.5 text-right tabular-nums">
                      Rp{Number(item.unitPrice).toLocaleString("id-ID")}
                    </td>
                    <td className="py-3.5 text-right tabular-nums font-semibold text-[#172033]">
                      Rp{Number(item.lineTotal).toLocaleString("id-ID")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Summary Totals */}
          <div className="border-t border-slate-200 pt-6">
            <div className="flex flex-col gap-6 sm:flex-row sm:justify-between">
              {/* Catatan / Terms */}
              <div className="flex-1 space-y-3 text-xs text-[#64748b]">
                {quotation.notes && (
                  <div>
                    <span className="font-semibold text-[#334155]">Catatan:</span>
                    <p className="mt-0.5 whitespace-pre-line">{quotation.notes}</p>
                  </div>
                )}
                {quotation.terms && (
                  <div>
                    <span className="font-semibold text-[#334155]">
                      Syarat &amp; Ketentuan:
                    </span>
                    <p className="mt-0.5 whitespace-pre-line">{quotation.terms}</p>
                  </div>
                )}
              </div>

              {/* Rincian Angka */}
              <div className="w-full sm:w-72 space-y-2 text-xs">
                <div className="flex justify-between text-[#64748b]">
                  <span>Subtotal</span>
                  <span className="tabular-nums font-medium text-[#172033]">
                    Rp{Number(quotation.subtotal).toLocaleString("id-ID")}
                  </span>
                </div>
                {Number(quotation.discountAmount) > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Diskon</span>
                    <span className="tabular-nums">
                      - Rp{Number(quotation.discountAmount).toLocaleString("id-ID")}
                    </span>
                  </div>
                )}
                {Number(quotation.taxAmount) > 0 && (
                  <div className="flex justify-between text-[#64748b]">
                    <span>Pajak</span>
                    <span className="tabular-nums text-[#172033]">
                      + Rp{Number(quotation.taxAmount).toLocaleString("id-ID")}
                    </span>
                  </div>
                )}
                <div className="border-t border-slate-200 pt-3 flex justify-between text-sm sm:text-base font-bold text-[#172033]">
                  <span>Total Estimasi</span>
                  <span className="tabular-nums text-[#2563eb] text-lg">
                    Rp{Number(quotation.total).toLocaleString("id-ID")}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bilah Aksi Kanan Bawah */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          <Link
            href={`/quotations/${id}/print`}
            target="_blank"
            className="inline-flex items-center gap-2 rounded-lg border border-[#cbd5e1] bg-white px-4 py-2 text-sm font-semibold text-[#334155] hover:bg-slate-50 hover:text-[#172033] transition"
            title="Buka pratinjau cetak dan simpan PDF"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Cetak / PDF</span>
          </Link>

          {quotation.convertedTo ? (
            <Link
              href={`/invoices/${quotation.convertedTo.id}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800 hover:bg-emerald-100 transition"
            >
              <span>Lihat Invoice #{quotation.convertedTo.documentNumber}</span>
            </Link>
          ) : (
            <button
              type="button"
              onClick={handleConvertToInvoice}
              disabled={converting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563eb] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1d4ed8] disabled:opacity-50 transition"
            >
              <Zap className="w-4 h-4" aria-hidden="true" />
              <span>{converting ? "Mengonversi..." : "Konversi ke Invoice"}</span>
            </button>
          )}

          <Link
            href={`/quotations/${id}/edit`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#cbd5e1] bg-white px-4 py-2 text-sm font-semibold text-[#334155] hover:bg-slate-50 hover:text-[#172033] transition"
          >
            <Edit className="w-4 h-4 text-[#64748b]" aria-hidden="true" />
            <span>Edit</span>
          </Link>

          {quotation.status !== "ACCEPTED" && !quotation.convertedTo && (
            <button
              type="button"
              onClick={() => handleStatusChange("ACCEPTED")}
              disabled={updating}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 transition"
            >
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>Tandai Disetujui</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 hover:bg-red-100 transition"
          >
            <Trash2 className="w-4 h-4 text-red-600" aria-hidden="true" />
            <span>Hapus</span>
          </button>
        </div>

        {/* Modal Konfirmasi Hapus */}
        {confirmDelete && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-quotation-title"
          >
            <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
              <h3 id="delete-quotation-title" className="text-base font-bold text-[#172033]">
                Hapus Penawaran?
              </h3>
              <p className="mt-2 text-xs text-[#64748b]">
                Apakah Anda yakin ingin menghapus penawaran{" "}
                <span className="font-bold text-[#172033]">{quotation.documentNumber}</span>? Tindakan ini tidak dapat dibatalkan.
              </p>
              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setConfirmDelete(false)}
                  disabled={isDeleting}
                  className="rounded-lg border border-[#cbd5e1] bg-white px-4 py-2 text-xs font-semibold text-[#334155] hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  disabled={isDeleting}
                  className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
                >
                  {isDeleting ? "Menghapus..." : "Ya, Hapus"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}

function invoiceAddress(address: string | null) {
  if (!address) return null;
  return (
    <p className="mt-1 text-xs text-[#64748b] whitespace-pre-line">
      {address}
    </p>
  );
}

export default function QuotationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#f8fafc] text-[#64748b] text-sm">
          <div className="flex items-center gap-3">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-[#2563eb] border-t-transparent" />
            <span>Memuat rincian penawaran...</span>
          </div>
        </div>
      }
    >
      <QuotationDetailContent params={params} />
    </Suspense>
  );
}
