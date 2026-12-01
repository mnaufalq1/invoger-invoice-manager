"use client";

import { Suspense, useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, X } from "lucide-react";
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

type Customer = {
  id: string;
  name: string;
  email: string | null;
};

type ItemRow = {
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
};

function EditQuotationContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const router = useRouter();

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  // Form states
  const [customerId, setCustomerId] = useState("");
  const [documentNumber, setDocumentNumber] = useState("");
  const [issueDate, setIssueDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [items, setItems] = useState<ItemRow[]>([]);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [taxAmount, setTaxAmount] = useState<number>(0);
  const [notes, setNotes] = useState("");
  const [terms, setTerms] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        const [custRes, quoRes] = await Promise.all([
          fetch("/api/customers"),
          fetch(`/api/quotations/${id}`),
        ]);

        if (quoRes.status === 401 || custRes.status === 401) {
          router.push("/login");
          return;
        }

        if (!quoRes.ok) throw new Error("Gagal mengambil data penawaran.");

        const custData = await custRes.json();
        setCustomers(custData.customers || []);

        const quoData = await quoRes.json();
        const quo = quoData.quotation;

        setCustomerId(quo.customerId);
        setDocumentNumber(quo.documentNumber);
        setIssueDate(quo.issueDate ? new Date(quo.issueDate).toISOString().split("T")[0] : "");
        setDueDate(quo.dueDate ? new Date(quo.dueDate).toISOString().split("T")[0] : "");
        setDiscountAmount(Number(quo.discountAmount) || 0);
        setTaxAmount(Number(quo.taxAmount) || 0);
        setNotes(quo.notes || "");
        setTerms(quo.terms || "");

        if (Array.isArray(quo.items) && quo.items.length > 0) {
          setItems(
            quo.items.map((it: { description: string; quantity: number | string; unit: string; unitPrice: number | string }) => ({
              description: it.description,
              quantity: Number(it.quantity) || 1,
              unit: it.unit || "unit",
              unitPrice: Number(it.unitPrice) || 0,
            }))
          );
        } else {
          setItems([{ description: "", quantity: 1, unit: "unit", unitPrice: 0 }]);
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Gagal memuat data penawaran.";
        setError(msg);
        toast.error(msg);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, [id, router]);

  function handleItemChange(
    index: number,
    field: keyof ItemRow,
    value: string | number
  ) {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: value };
    setItems(updated);
  }

  function handleAddItem() {
    setItems([...items, { description: "", quantity: 1, unit: "unit", unitPrice: 0 }]);
  }

  function handleRemoveItem(index: number) {
    if (items.length <= 1) return;
    setItems(items.filter((_, i) => i !== index));
  }

  const subtotal = items.reduce((acc, it) => {
    const qty = Number(it.quantity) || 0;
    const price = Number(it.unitPrice) || 0;
    return acc + qty * price;
  }, 0);

  const grandTotal = Math.max(
    0,
    subtotal - (Number(discountAmount) || 0) + (Number(taxAmount) || 0)
  );

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!customerId) {
      toast.error("Silakan pilih pelanggan terlebih dahulu.");
      setError("Silakan pilih pelanggan.");
      return;
    }

    for (let i = 0; i < items.length; i++) {
      if (!items[i].description.trim()) {
        const msg = `Deskripsi item baris ke-${i + 1} wajib diisi.`;
        toast.error(msg);
        setError(msg);
        return;
      }
    }

    setSaving(true);
    setError("");

    try {
      const res = await fetch(`/api/quotations/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId,
          documentNumber: documentNumber.trim(),
          issueDate,
          dueDate: dueDate || null,
          items,
          discountAmount: Number(discountAmount) || 0,
          taxAmount: Number(taxAmount) || 0,
          notes: notes.trim() || null,
          terms: terms.trim() || null,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Gagal memperbarui penawaran.");
      }

      toast.success("Penawaran berhasil diperbarui!");
      router.push(`/quotations/${id}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan sistem.";
      setError(msg);
      toast.error(msg);
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <AppShell title="Edit Penawaran">
        <div className="flex min-h-[40vh] items-center justify-center text-sm text-[#64748b]">
          Memuat form edit penawaran...
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell
      title={`Edit Penawaran #${documentNumber}`}
      subtitle="Perbarui informasi rincian penawaran harga."
    >
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Tombol Kembali di Kiri Atas */}
        <div>
          <Link
            href={`/quotations/${id}`}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#cbd5e1] bg-white px-3 py-1.5 text-xs font-semibold text-[#334155] hover:bg-slate-50 hover:text-[#172033] transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Kembali ke Detail Penawaran</span>
          </Link>
        </div>

        {error && (
          <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section: Pelanggan & Info Dasar */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-bold text-[#172033]">
              Informasi Penawaran &amp; Pelanggan
            </h2>

            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-[#334155]">
                  Pelanggan <span className="text-red-600">*</span>
                </label>
                <Select value={customerId} onValueChange={(val) => setCustomerId(val)}>
                  <SelectTrigger className="mt-1.5 w-full">
                    <SelectValue placeholder="Pilih Pelanggan" />
                  </SelectTrigger>
                  <SelectContent>
                    {customers.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        <span className="font-medium text-[#172033]">{c.name}</span>
                        {c.email && (
                          <span className="text-[#64748b] text-xs ml-1.5 font-normal">
                            ({c.email})
                          </span>
                        )}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label htmlFor="edit-quo-number" className="block text-sm font-medium text-[#334155]">
                  Nomor Penawaran <span className="text-red-600">*</span>
                </label>
                <input
                  id="edit-quo-number"
                  type="text"
                  value={documentNumber}
                  onChange={(e) => setDocumentNumber(e.target.value)}
                  required
                  className="mt-1.5 w-full rounded-lg border border-[#cbd5e1] bg-white px-3.5 py-2 text-sm text-[#172033] outline-none transition focus:border-[#2563eb] focus:ring-4 focus:ring-[#dbeafe]"
                />
              </div>

              <div>
                <label htmlFor="edit-quo-issue" className="block text-sm font-medium text-[#334155]">
                  Tanggal Terbit <span className="text-red-600">*</span>
                </label>
                <input
                  id="edit-quo-issue"
                  type="date"
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                  required
                  className="mt-1.5 w-full rounded-lg border border-[#cbd5e1] bg-white px-3.5 py-2 text-sm text-[#172033] outline-none transition focus:border-[#2563eb] focus:ring-4 focus:ring-[#dbeafe]"
                />
              </div>

              <div>
                <label htmlFor="edit-quo-due" className="block text-sm font-medium text-[#334155]">
                  Masa Berlaku (Opsional)
                </label>
                <input
                  id="edit-quo-due"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#cbd5e1] bg-white px-3.5 py-2 text-sm text-[#172033] outline-none transition focus:border-[#2563eb] focus:ring-4 focus:ring-[#dbeafe]"
                />
              </div>
            </div>
          </div>

          {/* Section: Daftar Item Penawaran */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-[#172033]">Rincian Item</h2>
              <button
                type="button"
                onClick={handleAddItem}
                className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-[#eff6ff] px-3 py-1.5 text-xs font-semibold text-[#1d4ed8] transition hover:bg-blue-100"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tambah Baris</span>
              </button>
            </div>

            <div className="mt-4 space-y-3">
              {items.map((item, index) => {
                const lineTotal =
                  (Number(item.quantity) || 0) * (Number(item.unitPrice) || 0);

                return (
                  <div
                    key={index}
                    className="flex flex-col gap-3 rounded-lg border border-slate-200 bg-[#f8fafc] p-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="flex-1">
                      <label className="text-xs font-medium text-[#64748b] sm:hidden">
                        Deskripsi Item
                      </label>
                      <input
                        type="text"
                        placeholder="Deskripsi layanan atau produk..."
                        value={item.description}
                        onChange={(e) =>
                          handleItemChange(index, "description", e.target.value)
                        }
                        className="w-full rounded-lg border border-[#cbd5e1] bg-white px-3 py-2 text-sm text-[#172033] placeholder-[#94a3b8] outline-none focus:border-[#2563eb] focus:ring-4 focus:ring-[#dbeafe] h-10"
                        required
                      />
                    </div>

                    <div className="w-full sm:w-28">
                      <label className="text-xs font-medium text-[#64748b] sm:hidden">
                        Qty
                      </label>
                      <ShadcnNumberInput
                        value={Number(item.quantity) || 0}
                        onChange={(val) => handleItemChange(index, "quantity", val)}
                        min={0.01}
                        step={1}
                        align="center"
                      />
                    </div>

                    <div className="w-full sm:w-24">
                      <label className="text-xs font-medium text-[#64748b] sm:hidden">
                        Satuan
                      </label>
                      <input
                        type="text"
                        placeholder="unit/proyek"
                        value={item.unit}
                        onChange={(e) =>
                          handleItemChange(index, "unit", e.target.value)
                        }
                        className="w-full rounded-lg border border-[#cbd5e1] bg-white px-3 py-2 text-sm text-[#172033] outline-none focus:border-[#2563eb] focus:ring-4 focus:ring-[#dbeafe] h-10"
                      />
                    </div>

                    <div className="w-full sm:w-44">
                      <label className="text-xs font-medium text-[#64748b] sm:hidden">
                        Harga (Rp)
                      </label>
                      <ShadcnNumberInput
                        value={Number(item.unitPrice) || 0}
                        onChange={(val) => handleItemChange(index, "unitPrice", val)}
                        min={0}
                        step={1000}
                        align="right"
                      />
                    </div>

                    <div className="flex items-center justify-between sm:w-32 sm:justify-end">
                      <span className="text-xs font-semibold text-[#172033] tabular-nums">
                        Rp{lineTotal.toLocaleString("id-ID")}
                      </span>
                      {items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(index)}
                          className="ml-3 rounded-md p-1 text-[#64748b] hover:bg-red-50 hover:text-red-600 transition"
                          aria-label={`Hapus baris ${index + 1}`}
                        >
                          <X className="w-4 h-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section: Kalkulasi Diskon, Pajak & Total */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-4">
              <div>
                <label htmlFor="edit-quo-notes" className="block text-sm font-medium text-[#334155]">
                  Catatan untuk Calon Klien (Opsional)
                </label>
                <textarea
                  id="edit-quo-notes"
                  rows={2}
                  placeholder="Contoh: Penawaran ini dibuat berdasarkan kebutuhan yang didiskusikan."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#cbd5e1] bg-white px-3.5 py-2 text-sm text-[#172033] placeholder-[#94a3b8] outline-none focus:border-[#2563eb] focus:ring-4 focus:ring-[#dbeafe]"
                />
              </div>

              <div>
                <label htmlFor="edit-quo-terms" className="block text-sm font-medium text-[#334155]">
                  Syarat &amp; Ketentuan (Opsional)
                </label>
                <textarea
                  id="edit-quo-terms"
                  rows={2}
                  placeholder="Contoh: Estimasi pengerjaan 14 hari kerja setelah penawaran disetujui."
                  value={terms}
                  onChange={(e) => setTerms(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#cbd5e1] bg-white px-3.5 py-2 text-sm text-[#172033] placeholder-[#94a3b8] outline-none focus:border-[#2563eb] focus:ring-4 focus:ring-[#dbeafe]"
                />
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
              <h2 className="text-base font-bold text-[#172033] mb-2">
                Ringkasan Penawaran
              </h2>

              <div className="flex items-center justify-between text-sm text-[#64748b]">
                <span>Subtotal</span>
                <span className="font-semibold text-[#172033] tabular-nums">
                  Rp{subtotal.toLocaleString("id-ID")}
                </span>
              </div>

              <div className="flex items-center justify-between gap-4 text-sm">
                <span className="text-[#64748b]">Potongan Diskon (Rp)</span>
                <div className="w-44">
                  <ShadcnNumberInput
                    value={discountAmount}
                    onChange={setDiscountAmount}
                    min={0}
                    step={5000}
                    align="right"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 text-sm">
                <span className="text-[#64748b]">Pajak Tambahan (Rp)</span>
                <div className="w-44">
                  <ShadcnNumberInput
                    value={taxAmount}
                    onChange={setTaxAmount}
                    min={0}
                    step={5000}
                    align="right"
                  />
                </div>
              </div>

              <div className="border-t border-slate-200 pt-3 flex items-center justify-between">
                <span className="text-base font-bold text-[#172033]">Total Estimasi</span>
                <span className="text-xl font-extrabold text-[#2563eb] tabular-nums">
                  Rp{grandTotal.toLocaleString("id-ID")}
                </span>
              </div>

              <div className="pt-4 flex justify-end gap-3">
                <Link
                  href={`/quotations/${id}`}
                  className="rounded-lg border border-[#cbd5e1] bg-white px-4 py-2.5 text-sm font-semibold text-[#334155] hover:bg-slate-50 transition"
                >
                  Batal
                </Link>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-[#2563eb] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1d4ed8] disabled:opacity-50"
                >
                  {saving ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </AppShell>
  );
}

export default function EditQuotationPage({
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
            <span>Memuat form edit penawaran...</span>
          </div>
        </div>
      }
    >
      <EditQuotationContent params={params} />
    </Suspense>
  );
}
