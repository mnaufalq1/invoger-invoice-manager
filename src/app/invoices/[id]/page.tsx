"use client";

import { Suspense, useCallback, useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CreditCard, Printer, Edit, Check, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";
import AppShell from "@/components/app-shell";
import { ShadcnNumberInput } from "@/components/ui/shadcn-number-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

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

type PaymentRecord = {
  id: string;
  amount: number | string;
  paymentDate: string;
  paymentMethod: string;
  reference: string | null;
  notes: string | null;
  createdAt: string;
};

type Invoice = {
  id: string;
  documentNumber: string;
  status: "DRAFT" | "SENT" | "ACCEPTED" | "REJECTED" | "PAID" | "OVERDUE" | "CANCELLED";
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
  payments?: PaymentRecord[];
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
  PAID: { label: "Lunas", className: "bg-emerald-50 border-emerald-200 text-emerald-800" },
  OVERDUE: { label: "Jatuh Tempo", className: "bg-amber-50 border-amber-200 text-amber-800" },
  CANCELLED: { label: "Dibatalkan", className: "bg-slate-100 border-slate-200 text-[#64748b]" },
};

const PAYMENT_METHODS: Record<string, string> = {
  BANK_TRANSFER: "Transfer Bank",
  CASH: "Tunai / Cash",
  QRIS: "QRIS",
  CREDIT_CARD: "Kartu Kredit",
  OTHER: "Lainnya",
};

function InvoiceDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  // Modal delete
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Modal Catat Pembayaran
  const [openPaymentModal, setOpenPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState<number>(0);
  const [paymentDate, setPaymentDate] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<string>("BANK_TRANSFER");
  const [paymentReference, setPaymentReference] = useState<string>("");
  const [paymentNotes, setPaymentNotes] = useState<string>("");
  const [savingPayment, setSavingPayment] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [invRes, profRes] = await Promise.all([
        fetch(`/api/invoices/${id}`),
        fetch("/api/settings/profile"),
      ]);

      if (invRes.status === 401) {
        router.push("/login");
        return;
      }

      if (!invRes.ok) {
        throw new Error("Gagal mengambil data invoice.");
      }

      const invData = await invRes.json();
      setInvoice(invData.invoice);

      if (profRes.ok) {
        const profData = await profRes.json();
        setProfile(profData.profile);
      }
    } catch {
      toast.error("Tidak dapat memuat rincian invoice.");
    } finally {
      setLoading(false);
    }
  }, [id, router]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
      setPaymentDate(new Date().toISOString().split("T")[0]);
    }, 0);
    return () => clearTimeout(timer);
  }, [loadData]);

  const totalPaid = (invoice?.payments || []).reduce(
    (sum, p) => sum + Number(p.amount),
    0
  );
  const invoiceTotal = Number(invoice?.total || 0);
  const balanceDue = Math.max(0, Math.round((invoiceTotal - totalPaid) * 100) / 100);

  function handleOpenPayment() {
    setPaymentAmount(balanceDue > 0 ? balanceDue : invoiceTotal);
    setPaymentDate(new Date().toISOString().split("T")[0]);
    setPaymentReference("");
    setPaymentNotes("");
    setOpenPaymentModal(true);
  }

  async function handleRecordPayment(e: React.FormEvent) {
    e.preventDefault();
    if (paymentAmount <= 0) {
      toast.error("Nominal pembayaran harus lebih dari 0.");
      return;
    }

    if (paymentAmount > balanceDue + 0.01) {
      toast.error(`Nominal tidak boleh melebihi sisa tagihan (Rp ${balanceDue.toLocaleString("id-ID")}).`);
      return;
    }

    setSavingPayment(true);

    try {
      const res = await fetch(`/api/invoices/${id}/payments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: paymentAmount,
          paymentDate,
          paymentMethod,
          reference: paymentReference.trim() || undefined,
          notes: paymentNotes.trim() || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Gagal mencatat pembayaran.");
      }

      toast.success(data.message || "Pembayaran berhasil dicatat.");
      setOpenPaymentModal(false);
      loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setSavingPayment(false);
    }
  }

  async function handleStatusChange(newStatus: string) {
    if (!invoice) return;
    setUpdating(true);

    try {
      const res = await fetch(`/api/invoices/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Gagal memperbarui status.");
      }

      setInvoice(data.invoice);
      toast.success(`Status berhasil diubah menjadi ${STATUS_LABELS[newStatus]?.label || newStatus}`);
      loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal memperbarui status.");
    } finally {
      setUpdating(false);
    }
  }

  async function handleDelete() {
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/invoices/${id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Gagal menghapus invoice.");
      }

      toast.success("Invoice berhasil dihapus.");
      router.push("/invoices");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Gagal menghapus invoice.");
      setConfirmDelete(false);
    } finally {
      setIsDeleting(false);
    }
  }

  if (loading) {
    return (
      <AppShell>
        <div className="flex min-h-[50vh] items-center justify-center text-zinc-500">
          Memuat invoice...
        </div>
      </AppShell>
    );
  }

  if (!invoice) {
    return (
      <AppShell>
        <div className="flex min-h-[50vh] flex-col items-center justify-center">
          <p className="text-zinc-400">Invoice tidak ditemukan atau telah dihapus.</p>
          <Link
            href="/invoices"
            className="mt-4 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
          >
            Kembali ke Daftar Invoice
          </Link>
        </div>
      </AppShell>
    );
  }

  const statusInfo = STATUS_LABELS[invoice.status] || {
    label: invoice.status,
    className: "bg-slate-100 border-slate-200 text-[#64748b]",
  };

  const formattedIssueDate = new Date(invoice.issueDate).toLocaleDateString(
    "id-ID",
    { day: "numeric", month: "long", year: "numeric" }
  );

  const formattedDueDate = invoice.dueDate
    ? new Date(invoice.dueDate).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;

  return (
    <AppShell
      title={`Invoice #${invoice.documentNumber}`}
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
            href="/invoices"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#cbd5e1] bg-white px-3 py-1.5 text-xs font-semibold text-[#334155] hover:bg-slate-50 hover:text-[#172033] transition"
          >
            <span>&larr; Kembali ke Invoice</span>
          </Link>
        </div>

        {/* Paper Invoice Box */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-10">
          {/* Header invoice: Pengirim vs Penerima */}
          <div className="flex flex-col gap-8 sm:flex-row sm:justify-between border-b border-slate-200 pb-8">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[#2563eb]">
                Penerbit Tagihan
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
                Ditagihkan Kepada
              </span>
              <h3 className="mt-1 text-lg font-bold text-[#172033]">
                {invoice.customer.name}
              </h3>
              {invoice.customer.address && (
                <p className="mt-1 text-xs text-[#64748b] whitespace-pre-line">
                  {invoice.customer.address}
                </p>
              )}
              {invoice.customer.email && (
                <p className="mt-0.5 text-xs text-[#64748b]">
                  Email: {invoice.customer.email}
                </p>
              )}
              {invoice.customer.phone && (
                <p className="mt-0.5 text-xs text-[#64748b]">
                  Telp: {invoice.customer.phone}
                </p>
              )}
            </div>
          </div>

          {/* Info Tanggal & Nomor */}
          <div className="grid grid-cols-2 gap-4 py-6 sm:grid-cols-4 border-b border-slate-200 text-xs">
            <div>
              <span className="font-medium text-[#64748b]">Nomor Invoice</span>
              <p className="mt-1 font-bold text-[#172033] text-sm">
                {invoice.documentNumber}
              </p>
            </div>
            <div>
              <span className="font-medium text-[#64748b]">Tanggal Terbit</span>
              <p className="mt-1 font-semibold text-[#172033]">
                {formattedIssueDate}
              </p>
            </div>
            <div>
              <span className="font-medium text-[#64748b]">Jatuh Tempo</span>
              <p className="mt-1 font-semibold text-[#172033]">
                {formattedDueDate || "-"}
              </p>
            </div>
            <div>
              <span className="font-medium text-[#64748b]">Status Tagihan</span>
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
                  <th className="py-3 text-right font-semibold">Jumlah</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[#334155]">
                {invoice.items.map((item) => (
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

          {/* Summary Totals & Sisa Tagihan */}
          <div className="border-t border-slate-200 pt-6">
            <div className="flex flex-col gap-6 sm:flex-row sm:justify-between">
              {/* Catatan / Terms */}
              <div className="flex-1 space-y-3 text-xs text-[#64748b]">
                {invoice.notes && (
                  <div>
                    <span className="font-semibold text-[#334155]">Catatan:</span>
                    <p className="mt-0.5 whitespace-pre-line">{invoice.notes}</p>
                  </div>
                )}
                {invoice.terms && (
                  <div>
                    <span className="font-semibold text-[#334155]">
                      Syarat &amp; Ketentuan:
                    </span>
                    <p className="mt-0.5 whitespace-pre-line">{invoice.terms}</p>
                  </div>
                )}
              </div>

              {/* Rincian Angka & Pembayaran */}
              <div className="w-full sm:w-80 space-y-2 text-xs">
                <div className="flex justify-between text-[#64748b]">
                  <span>Subtotal</span>
                  <span className="tabular-nums font-medium text-[#172033]">
                    Rp{Number(invoice.subtotal).toLocaleString("id-ID")}
                  </span>
                </div>
                {Number(invoice.discountAmount) > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>Diskon</span>
                    <span className="tabular-nums">
                      - Rp{Number(invoice.discountAmount).toLocaleString("id-ID")}
                    </span>
                  </div>
                )}
                {Number(invoice.taxAmount) > 0 && (
                  <div className="flex justify-between text-[#64748b]">
                    <span>Pajak</span>
                    <span className="tabular-nums text-[#172033]">
                      + Rp{Number(invoice.taxAmount).toLocaleString("id-ID")}
                    </span>
                  </div>
                )}
                <div className="border-t border-slate-200 pt-2.5 flex justify-between text-sm font-bold text-[#172033]">
                  <span>Total Tagihan</span>
                  <span className="tabular-nums text-[#2563eb] text-base">
                    Rp{Number(invoice.total).toLocaleString("id-ID")}
                  </span>
                </div>

                {/* Info Akumulasi Pembayaran Riil */}
                {totalPaid > 0 && (
                  <div className="flex justify-between text-emerald-700 pt-1 border-t border-slate-100">
                    <span>Telah Dibayar</span>
                    <span className="tabular-nums font-bold">
                      - Rp{totalPaid.toLocaleString("id-ID")}
                    </span>
                  </div>
                )}

                <div className="border-t border-slate-200 pt-2 flex justify-between items-center text-sm font-bold">
                  <span className="text-[#334155]">Sisa Tagihan:</span>
                  <span
                    className={`tabular-nums text-base ${
                      balanceDue <= 0 ? "text-emerald-700" : "text-amber-700"
                    }`}
                  >
                    Rp{balanceDue.toLocaleString("id-ID")}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Section: Riwayat Catatan Pembayaran */}
          {invoice.payments && invoice.payments.length > 0 && (
            <div className="mt-8 border-t border-slate-200 pt-6">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                  Riwayat Pembayaran Diterima
                </h3>
                <span className="text-xs text-[#64748b]">
                  {invoice.payments.length} transaksi pembayaran
                </span>
              </div>

              <div className="overflow-x-auto rounded-lg border border-slate-200 bg-[#f8fafc]">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 bg-slate-50 text-[#64748b] font-semibold">
                    <tr>
                      <th className="px-4 py-2.5">Tanggal</th>
                      <th className="px-4 py-2.5">Metode</th>
                      <th className="px-4 py-2.5">Referensi / Catatan</th>
                      <th className="px-4 py-2.5 text-right">Jumlah Dibayar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-[#334155]">
                    {invoice.payments.map((p) => {
                      const pDateStr = new Date(p.paymentDate).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      });

                      return (
                        <tr key={p.id}>
                          <td className="px-4 py-2.5 text-[#64748b]">{pDateStr}</td>
                          <td className="px-4 py-2.5">
                            <span className="rounded bg-white border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-[#334155]">
                              {PAYMENT_METHODS[p.paymentMethod] || p.paymentMethod}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 text-[#64748b]">
                            {p.reference && (
                              <span className="font-mono text-[#172033] mr-2">#{p.reference}</span>
                            )}
                            {p.notes || "-"}
                          </td>
                          <td className="px-4 py-2.5 text-right font-bold text-emerald-700 tabular-nums">
                            Rp{Number(p.amount).toLocaleString("id-ID")}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Bilah Aksi Kanan Bawah */}
        <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
          {balanceDue > 0 && invoice.status !== "CANCELLED" && (
            <button
              type="button"
              onClick={handleOpenPayment}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition"
            >
              <CreditCard className="w-4 h-4" aria-hidden="true" />
              <span>Catat Pembayaran</span>
            </button>
          )}

          <Link
            href={`/invoices/${id}/print`}
            target="_blank"
            className="inline-flex items-center gap-2 rounded-lg border border-[#cbd5e1] bg-white px-4 py-2 text-sm font-semibold text-[#334155] hover:bg-slate-50 hover:text-[#172033] transition"
            title="Buka pratinjau cetak dan simpan PDF"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>Cetak / PDF</span>
          </Link>

          <Link
            href={`/invoices/${id}/edit`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#cbd5e1] bg-white px-4 py-2 text-sm font-semibold text-[#334155] hover:bg-slate-50 hover:text-[#172033] transition"
          >
            <Edit className="w-4 h-4 text-[#64748b]" aria-hidden="true" />
            <span>Edit</span>
          </Link>

          {invoice.status !== "PAID" && (
            <button
              type="button"
              onClick={() => handleStatusChange("PAID")}
              disabled={updating}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 transition"
            >
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>Tandai Lunas</span>
            </button>
          )}

          {invoice.status !== "SENT" && (
            <button
              type="button"
              onClick={() => handleStatusChange("SENT")}
              disabled={updating}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563eb] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1d4ed8] disabled:opacity-50 transition"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>Tandai Terkirim</span>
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

        {/* Modal Catat Pembayaran */}
        {openPaymentModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="payment-modal-title"
          >
            <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200">
                <div>
                  <h3 id="payment-modal-title" className="text-base font-bold text-[#172033]">
                    Catat Pembayaran
                  </h3>
                  <p className="text-xs text-[#64748b] mt-0.5">
                    Invoice #{invoice.documentNumber}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenPaymentModal(false)}
                  aria-label="Tutup modal pembayaran"
                  className="rounded-lg p-1 text-[#64748b] hover:bg-slate-100 hover:text-[#172033]"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleRecordPayment} className="mt-4 space-y-4">
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs">
                  <span className="text-amber-800 font-medium">Sisa Tagihan Saat Ini:</span>
                  <p className="text-base font-bold text-[#172033] tabular-nums mt-0.5">
                    Rp{balanceDue.toLocaleString("id-ID")}
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#334155] mb-1.5">
                    Jumlah Nominal Diterima (Rp) <span className="text-red-600">*</span>
                  </label>
                  <ShadcnNumberInput
                    value={paymentAmount}
                    onChange={setPaymentAmount}
                    max={balanceDue}
                    step={1000}
                    align="right"
                  />
                  {paymentAmount === balanceDue && (
                    <p className="mt-1 text-xs text-emerald-700">
                      Pembayaran penuh (akan langsung melunasi invoice).
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="payment-date" className="block text-sm font-medium text-[#334155] mb-1.5">
                    Tanggal Pembayaran <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="payment-date"
                    type="date"
                    value={paymentDate}
                    onChange={(e) => setPaymentDate(e.target.value)}
                    required
                    className="w-full rounded-lg border border-[#cbd5e1] bg-white px-3 py-2 text-sm text-[#172033] outline-none focus:border-[#2563eb] focus:ring-4 focus:ring-[#dbeafe]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#334155] mb-1.5">
                    Metode Pembayaran
                  </label>
                  <Select value={paymentMethod} onValueChange={(val) => setPaymentMethod(val)}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Pilih Metode Pembayaran" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BANK_TRANSFER">Transfer Bank</SelectItem>
                      <SelectItem value="CASH">Tunai / Cash</SelectItem>
                      <SelectItem value="QRIS">QRIS</SelectItem>
                      <SelectItem value="CREDIT_CARD">Kartu Kredit</SelectItem>
                      <SelectItem value="OTHER">Lainnya</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label htmlFor="payment-ref" className="block text-sm font-medium text-[#334155] mb-1.5">
                    Nomor Referensi / Bukti Transfer (Opsional)
                  </label>
                  <input
                    id="payment-ref"
                    type="text"
                    placeholder="Contoh: BCA-TRX-94829"
                    value={paymentReference}
                    onChange={(e) => setPaymentReference(e.target.value)}
                    className="w-full rounded-lg border border-[#cbd5e1] bg-white px-3 py-2 text-sm text-[#172033] placeholder-[#94a3b8] outline-none focus:border-[#2563eb] focus:ring-4 focus:ring-[#dbeafe]"
                  />
                </div>

                <div>
                  <label htmlFor="payment-notes" className="block text-sm font-medium text-[#334155] mb-1.5">
                    Catatan Pembayaran (Opsional)
                  </label>
                  <input
                    id="payment-notes"
                    type="text"
                    placeholder="Contoh: Diterima via rekening bisnis"
                    value={paymentNotes}
                    onChange={(e) => setPaymentNotes(e.target.value)}
                    className="w-full rounded-lg border border-[#cbd5e1] bg-white px-3 py-2 text-sm text-[#172033] placeholder-[#94a3b8] outline-none focus:border-[#2563eb] focus:ring-4 focus:ring-[#dbeafe]"
                  />
                </div>

                <div className="pt-2 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setOpenPaymentModal(false)}
                    className="rounded-lg border border-[#cbd5e1] bg-white px-4 py-2 text-xs font-semibold text-[#334155] hover:bg-slate-50"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={savingPayment}
                    className="rounded-lg bg-emerald-600 px-5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-50 transition"
                  >
                    {savingPayment ? "Menyimpan..." : "Simpan Pembayaran"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Modal Konfirmasi Hapus */}
        {confirmDelete && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-invoice-title"
          >
            <div className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
              <h3 id="delete-invoice-title" className="text-base font-bold text-[#172033]">
                Hapus Invoice?
              </h3>
              <p className="mt-2 text-xs text-[#64748b]">
                Apakah Anda yakin ingin menghapus invoice{" "}
                <span className="font-bold text-[#172033]">{invoice.documentNumber}</span>? Tindakan ini tidak dapat dibatalkan.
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

export default function InvoiceDetailPage({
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
            <span>Memuat rincian invoice...</span>
          </div>
        </div>
      }
    >
      <InvoiceDetailContent params={params} />
    </Suspense>
  );
}
