"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Users } from "lucide-react";
import { toast } from "sonner";
import AppShell from "@/components/app-shell";

type Customer = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  notes: string | null;
  createdAt: string;
};

type FormData = {
  id?: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  notes: string;
};

const initialFormData: FormData = {
  name: "",
  email: "",
  phone: "",
  address: "",
  notes: "",
};

export default function CustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // Modal form state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [formError, setFormError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Modal delete state
  const [customerToDelete, setCustomerToDelete] = useState<Customer | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadCustomers = useCallback(
    async (searchQuery = "") => {
      try {
        const url = searchQuery
          ? `/api/customers?search=${encodeURIComponent(searchQuery)}`
          : "/api/customers";
        const response = await fetch(url);

        if (response.status === 401) {
          router.push("/login");
          return;
        }

        if (!response.ok) {
          throw new Error("Gagal memuat data pelanggan.");
        }

        const data = await response.json();
        setCustomers(data.customers || []);
      } catch {
        toast.error("Tidak dapat memuat data pelanggan. Silakan refresh halaman.");
      } finally {
        setLoading(false);
      }
    },
    [router]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadCustomers();
    }, 0);
    return () => {
      clearTimeout(timer);
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    };
  }, [loadCustomers]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        if (isFormOpen && !isSaving) setIsFormOpen(false);
        if (customerToDelete && !isDeleting) setCustomerToDelete(null);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isFormOpen, isSaving, customerToDelete, isDeleting]);

  function handleSearchChange(e: React.ChangeEvent<HTMLInputElement>) {
    const val = e.target.value;
    setSearchTerm(val);
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => {
      void loadCustomers(val);
    }, 250);
  }

  function openCreateModal() {
    setFormData(initialFormData);
    setFormError("");
    setIsFormOpen(true);
  }

  function openEditModal(customer: Customer) {
    setFormData({
      id: customer.id,
      name: customer.name,
      email: customer.email || "",
      phone: customer.phone || "",
      address: customer.address || "",
      notes: customer.notes || "",
    });
    setFormError("");
    setIsFormOpen(true);
  }

  async function handleFormSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!formData.name.trim()) {
      setFormError("Nama pelanggan wajib diisi.");
      return;
    }

    setIsSaving(true);
    setFormError("");

    try {
      const isEdit = Boolean(formData.id);
      const url = isEdit ? `/api/customers/${formData.id}` : "/api/customers";
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.message || "Gagal menyimpan data pelanggan.");
      }

      toast.success(result.message || "Data pelanggan berhasil disimpan.");
      setIsFormOpen(false);
      void loadCustomers(searchTerm);
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan sistem.";
      setFormError(msg);
      toast.error(msg);
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteConfirm() {
    if (!customerToDelete) return;
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/customers/${customerToDelete.id}`, {
        method: "DELETE",
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.message || "Gagal menghapus pelanggan.");
      }

      toast.success(result.message || "Pelanggan berhasil dihapus.");
      setCustomerToDelete(null);
      void loadCustomers(searchTerm);
    } catch (err) {
      toast.error(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat menghapus pelanggan."
      );
      setCustomerToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <AppShell
      title="Pelanggan"
      subtitle="Kelola data kontak dan informasi pelanggan Anda."
      action={
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#2563eb] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#1d4ed8]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Tambah Pelanggan</span>
        </button>
      }
    >
      {/* Action Bar Search */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-md">
          <label htmlFor="customer-search" className="sr-only">
            Cari pelanggan
          </label>
          <input
            id="customer-search"
            type="text"
            placeholder="Cari pelanggan (nama, email, telepon)..."
            value={searchTerm}
            onChange={handleSearchChange}
            className="w-full rounded-lg border border-[#cbd5e1] bg-white px-4 py-2.5 text-sm text-[#172033] outline-none transition placeholder-[#94a3b8] focus:border-[#2563eb] focus:ring-4 focus:ring-[#dbeafe]"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                void loadCustomers("");
              }}
              className="absolute right-3 top-2.5 text-xs font-medium text-[#64748b] hover:text-[#172033]"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Content Table */}
      {loading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-12 text-center text-sm text-[#64748b]">
          Memuat daftar pelanggan...
        </div>
      ) : customers.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <div className="flex justify-center mb-3">
            <Users className="w-11 h-11 text-slate-300" aria-hidden="true" />
          </div>
          <h2 className="mt-2 text-lg font-bold text-[#172033]">
            {searchTerm ? "Pelanggan tidak ditemukan" : "Belum ada pelanggan"}
          </h2>
          <p className="mt-1 text-sm text-[#64748b]">
            {searchTerm
              ? "Coba kata kunci pencarian yang lain."
              : "Mulai tambahkan pelanggan pertama Anda untuk membuat invoice dan penawaran."}
          </p>
          {!searchTerm && (
            <button
              type="button"
              onClick={openCreateModal}
              className="mt-5 inline-flex items-center gap-1.5 rounded-lg bg-[#2563eb] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1d4ed8] transition"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Tambah Pelanggan Pertama</span>
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-[#64748b]">
                <tr>
                  <th className="px-6 py-3.5">Nama Pelanggan</th>
                  <th className="px-6 py-3.5">Kontak</th>
                  <th className="px-6 py-3.5">Alamat</th>
                  <th className="px-6 py-3.5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customers.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50 transition">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-[#172033]">{c.name}</div>
                      {c.notes && (
                        <div className="mt-1 text-xs text-[#64748b]">
                          Catatan: {c.notes}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 text-[#334155]">
                      <div>{c.email || "-"}</div>
                      <div className="text-xs text-[#64748b]">{c.phone || ""}</div>
                    </td>
                    <td className="px-6 py-4 text-[#334155]">
                      {c.address ? (
                        <span className="line-clamp-2 max-w-xs">{c.address}</span>
                      ) : (
                        "-"
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(c)}
                          className="rounded-lg border border-[#cbd5e1] bg-white px-3 py-1.5 text-xs font-medium text-[#334155] transition hover:bg-slate-50"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setCustomerToDelete(c)}
                          className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-medium text-red-700 transition hover:bg-red-100"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Tambah / Edit Pelanggan */}
      {isFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="customer-modal-title"
        >
          <div className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <h2 id="customer-modal-title" className="text-lg font-bold text-[#172033]">
              {formData.id ? "Edit Pelanggan" : "Tambah Pelanggan Baru"}
            </h2>
            <p className="mt-1 text-sm text-[#64748b]">
              Isi informasi pelanggan di bawah ini.
            </p>

            {formError && (
              <div role="alert" className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="mt-5 space-y-4">
              <div>
                <label htmlFor="customer-name" className="block text-sm font-medium text-[#334155]">
                  Nama Pelanggan <span className="text-red-600">*</span>
                </label>
                <input
                  id="customer-name"
                  type="text"
                  required
                  placeholder="Nama perusahaan atau perorangan"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-[#cbd5e1] bg-white px-3.5 py-2 text-sm text-[#172033] outline-none transition placeholder-[#94a3b8] focus:border-[#2563eb] focus:ring-4 focus:ring-[#dbeafe]"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="customer-email" className="block text-sm font-medium text-[#334155]">
                    Email (Opsional)
                  </label>
                  <input
                    id="customer-email"
                    type="email"
                    placeholder="email@example.com"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-[#cbd5e1] bg-white px-3.5 py-2 text-sm text-[#172033] outline-none transition placeholder-[#94a3b8] focus:border-[#2563eb] focus:ring-4 focus:ring-[#dbeafe]"
                  />
                </div>

                <div>
                  <label htmlFor="customer-phone" className="block text-sm font-medium text-[#334155]">
                    No. Telepon / WA (Opsional)
                  </label>
                  <input
                    id="customer-phone"
                    type="tel"
                    placeholder="0812xxxxxxxx"
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    className="mt-1 w-full rounded-lg border border-[#cbd5e1] bg-white px-3.5 py-2 text-sm text-[#172033] outline-none transition placeholder-[#94a3b8] focus:border-[#2563eb] focus:ring-4 focus:ring-[#dbeafe]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="customer-address" className="block text-sm font-medium text-[#334155]">
                  Alamat (Opsional)
                </label>
                <textarea
                  id="customer-address"
                  rows={2}
                  placeholder="Alamat lengkap pelanggan"
                  value={formData.address}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-[#cbd5e1] bg-white px-3.5 py-2 text-sm text-[#172033] outline-none transition placeholder-[#94a3b8] focus:border-[#2563eb] focus:ring-4 focus:ring-[#dbeafe]"
                />
              </div>

              <div>
                <label htmlFor="customer-notes" className="block text-sm font-medium text-[#334155]">
                  Catatan Tambahan (Opsional)
                </label>
                <textarea
                  id="customer-notes"
                  rows={2}
                  placeholder="Catatan khusus, PIC, nomor referensi, dll."
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                  className="mt-1 w-full rounded-lg border border-[#cbd5e1] bg-white px-3.5 py-2 text-sm text-[#172033] outline-none transition placeholder-[#94a3b8] focus:border-[#2563eb] focus:ring-4 focus:ring-[#dbeafe]"
                />
              </div>

              <div className="mt-6 flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsFormOpen(false)}
                  disabled={isSaving}
                  className="rounded-lg border border-[#cbd5e1] bg-white px-4 py-2 text-sm font-medium text-[#334155] transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-lg bg-[#2563eb] px-5 py-2 text-sm font-semibold text-white transition hover:bg-[#1d4ed8] disabled:opacity-50"
                >
                  {isSaving ? "Menyimpan..." : "Simpan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Konfirmasi Hapus */}
      {customerToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-customer-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-xl">
            <h2 id="delete-customer-title" className="text-lg font-bold text-[#172033]">
              Hapus Pelanggan?
            </h2>
            <p className="mt-2 text-sm text-[#64748b]">
              Apakah Anda yakin ingin menghapus pelanggan{" "}
              <span className="font-semibold text-[#172033]">
                &ldquo;{customerToDelete.name}&rdquo;
              </span>
              ? Tindakan ini tidak dapat dibatalkan.
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setCustomerToDelete(null)}
                disabled={isDeleting}
                className="rounded-lg border border-[#cbd5e1] bg-white px-4 py-2 text-sm font-medium text-[#334155] hover:bg-slate-50 disabled:opacity-50"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
                disabled={isDeleting}
                className="rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {isDeleting ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
