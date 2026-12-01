"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowLeft, Plus, X } from "lucide-react";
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
  phone: string | null;
};

type ItemRow = {
  description: string;
  quantity: number;
  unit: string;
  unitPrice: number;
};

const initialItem: ItemRow = {
  description: "",
  quantity: 1,
  unit: "unit",
  unitPrice: 0,
};

export default function NewQuotationPage() {
  const router = useRouter();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loadingCustomers, setLoadingCustomers] = useState(true);

  // Form states
  const [customerId, setCustomerId] = useState("");
  const [documentNumber, setDocumentNumber] = useState("");
  const [issueDate, setIssueDate] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [items, setItems] = useState<ItemRow[]>([{ ...initialItem }]);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [taxAmount, setTaxAmount] = useState<number>(0);
  const [notes, setNotes] = useState("");
  const [terms, setTerms] = useState("");

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [isLimitReached, setIsLimitReached] = useState(false);

  useEffect(() => {
    async function fetchCustomers() {
      setIssueDate(new Date().toISOString().split("T")[0]);
      try {
        const res = await fetch("/api/customers");
        if (res.status === 401) {
          router.push("/login");
          return;
        }
        if (!res.ok) throw new Error();
        const data = await res.json();
        setCustomers(data.customers || []);
        if (data.customers?.length > 0) {
          setCustomerId(data.customers[0].id);
        }
      } catch {
        toast.error("Gagal memuat daftar pelanggan.");
      } finally {
        setLoadingCustomers(false);
      }
    }

    fetchCustomers();
  }, [router]);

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
    setItems([...items, { ...initialItem }]);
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
      const res = await fetch("/api/quotations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerId,
          documentNumber: documentNumber.trim() || undefined,
          issueDate,
          dueDate: dueDate || undefined,
          items,
          discountAmount: Number(discountAmount) || 0,
          taxAmount: Number(taxAmount) || 0,
          notes: notes.trim() || undefined,
          terms: terms.trim() || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 403 || data.limitReached) {
          setIsLimitReached(true);
        }
        throw new Error(data.message || "Gagal membuat penawaran.");
      }

      toast.success("Penawaran berhasil dibuat!");
      router.push(`/quotations/${data.quotation.id}`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan sistem.";
      setError(msg);
      toast.error(msg);
      setSaving(false);
    }
  }

  return (
    <AppShell
      title="Buat Penawaran Baru"
      subtitle="Isi rincian penawaran harga (quotation) untuk calon klien."
    >
      <div className="max-w-5xl mx-auto">
        {/* Tombol Kembali di Kiri Atas */}
        <div className="mb-6">
          <Link
            href="/quotations"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#cbd5e1] bg-white px-3 py-1.5 text-xs font-semibold text-[#334155] hover:bg-slate-50 hover:text-[#172033] transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Kembali ke Penawaran</span>
          </Link>
        </div>

        {/* Banner Peringatan Kuota Free */}
        {isLimitReached && (
          <div className="mb-6 flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100 text-amber-700">
                <AlertTriangle className="w-5 h-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-[#172033]">
                  Batas Kuota Bulanan Paket Free Tercapai
                </h2>
                <p className="mt-0.5 text-xs text-amber-900">
                  {error || "Anda telah mencapai batas 10 penawaran/bulan untuk paket Free."}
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

        {error && !isLimitReached && (
          <div role="alert" className="mb-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Section: Pelanggan & Info Dasar */}
          <div className="rounded-xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-bold text-[#172033]">
              Informasi Penawaran &amp; Pelanggan
            </h2>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-sm font-medium text-[#334155]">
                  Pelanggan <span className="text-red-600">*</span>
                </label>
                {loadingCustomers ? (
                  <div className="mt-1.5 h-10 animate-pulse rounded-lg bg-slate-100" />
                ) : customers.length === 0 ? (
                  <div className="mt-1.5 text-xs text-amber-700">
                    Belum ada pelanggan.{" "}
                    <Link href="/customers" className="underline font-semibold text-[#2563eb]">
                      Tambah pelanggan baru
                    </Link>
                  </div>
                ) : (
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
                )}
              </div>

              <div>
                <label htmlFor="quo-doc-number" className="block text-sm font-medium text-[#334155]">
                  Nomor Penawaran (Opsional)
                </label>
                <input
                  id="quo-doc-number"
                  type="text"
                  placeholder="Otomatis: QUO-YYYYMM-XXXX"
                  value={documentNumber}
                  onChange={(e) => setDocumentNumber(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#cbd5e1] bg-white px-3.5 py-2 text-sm text-[#172033] placeholder-[#94a3b8] outline-none focus:border-[#2563eb] focus:ring-4 focus:ring-[#dbeafe]"
                />
                <p className="mt-1 text-xs text-[#64748b]">
                  Kosongkan jika ingin nomor dibuat otomatis oleh sistem.
                </p>
              </div>

              <div>
                <label htmlFor="quo-issue-date" className="block text-sm font-medium text-[#334155]">
                  Tanggal Terbit <span className="text-red-600">*</span>
                </label>
                <input
                  id="quo-issue-date"
                  type="date"
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#cbd5e1] bg-white px-3.5 py-2 text-sm text-[#172033] outline-none focus:border-[#2563eb] focus:ring-4 focus:ring-[#dbeafe]"
                  required
                />
              </div>

              <div>
                <label htmlFor="quo-due-date" className="block text-sm font-medium text-[#334155]">
                  Masa Berlaku Penawaran (Opsional)
                </label>
                <input
                  id="quo-due-date"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#cbd5e1] bg-white px-3.5 py-2 text-sm text-[#172033] outline-none focus:border-[#2563eb] focus:ring-4 focus:ring-[#dbeafe]"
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
                <label htmlFor="quo-notes" className="block text-sm font-medium text-[#334155]">
                  Catatan untuk Calon Klien (Opsional)
                </label>
                <textarea
                  id="quo-notes"
                  rows={2}
                  placeholder="Contoh: Penawaran ini dibuat berdasarkan kebutuhan yang didiskusikan."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-[#cbd5e1] bg-white px-3.5 py-2 text-sm text-[#172033] placeholder-[#94a3b8] outline-none focus:border-[#2563eb] focus:ring-4 focus:ring-[#dbeafe]"
                />
              </div>

              <div>
                <label htmlFor="quo-terms" className="block text-sm font-medium text-[#334155]">
                  Syarat &amp; Ketentuan (Opsional)
                </label>
                <textarea
                  id="quo-terms"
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
                  href="/quotations"
                  className="rounded-lg border border-[#cbd5e1] bg-white px-4 py-2.5 text-sm font-semibold text-[#334155] hover:bg-slate-50 transition"
                >
                  Batal
                </Link>
                <button
                  type="submit"
                  disabled={saving || isLimitReached}
                  className="rounded-lg bg-[#2563eb] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1d4ed8] disabled:opacity-50"
                >
                  {saving ? "Menyimpan..." : "Simpan Penawaran"}
                </button>
              </div>
            </div>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
