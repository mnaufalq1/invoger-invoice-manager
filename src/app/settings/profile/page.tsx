"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Mail,
  Phone,
  MapPin,
  FileText,
  Save,
  Undo2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import AppShell from "@/components/app-shell";

type BusinessProfile = {
  businessName: string;
  businessEmail: string;
  businessPhone: string;
  businessAddress: string;
  taxNumber: string;
};

const DEFAULT_PROFILE: BusinessProfile = {
  businessName: "",
  businessEmail: "",
  businessPhone: "",
  businessAddress: "",
  taxNumber: "",
};

export default function BusinessProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<BusinessProfile>(DEFAULT_PROFILE);
  const [savedProfile, setSavedProfile] =
    useState<BusinessProfile>(DEFAULT_PROFILE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadProfile = useCallback(async () => {
    try {
      const res = await fetch("/api/profile");
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      if (res.ok) {
        const data = await res.json();
        const p = data.profile || {};
        const loaded: BusinessProfile = {
          businessName: p.businessName || "",
          businessEmail: p.businessEmail || "",
          businessPhone: p.businessPhone || "",
          businessAddress: p.businessAddress || "",
          taxNumber: p.taxNumber || "",
        };
        setProfile(loaded);
        setSavedProfile(loaded);
      }
    } catch {
      setMsg({ type: "error", text: "Gagal memuat profil bisnis." });
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadProfile();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadProfile]);

  // Cek apakah ada perubahan yang belum disimpan (isDirty)
  const isDirty =
    profile.businessName !== savedProfile.businessName ||
    profile.businessEmail !== savedProfile.businessEmail ||
    profile.businessPhone !== savedProfile.businessPhone ||
    profile.businessAddress !== savedProfile.businessAddress ||
    profile.taxNumber !== savedProfile.taxNumber;

  function handleUndo() {
    setProfile({ ...savedProfile });
    setMsg(null);
    toast.info("Perubahan form profil telah dikembalikan ke data sebelumnya.");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(profile),
      });
      if (res.ok) {
        setSavedProfile({ ...profile });
        setMsg({ type: "success", text: "Profil bisnis berhasil disimpan!" });
        toast.success("Profil bisnis berhasil diperbarui.");
      } else {
        const err = await res.json().catch(() => ({}));
        setMsg({
          type: "error",
          text: err.message || err.error || "Gagal menyimpan profil bisnis.",
        });
        toast.error("Gagal menyimpan profil bisnis.");
      }
    } catch {
      setMsg({ type: "error", text: "Terjadi kesalahan jaringan." });
      toast.error("Kesalahan jaringan saat menyimpan profil.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <AppShell
      title="Profil Bisnis"
      subtitle="Kelola identitas usaha Anda yang akan dicetak di faktur dan penawaran resmi."
    >
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Tombol Navigasi Kembali */}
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
          <div className="py-16 rounded-xl border border-slate-200 bg-white flex flex-col items-center justify-center gap-3 text-[#64748b]">
            <Loader2 className="w-7 h-7 animate-spin text-[#2563eb]" aria-hidden="true" />
            <p className="text-sm">Memuat profil usaha...</p>
          </div>
        ) : (
          <>
            {/* FORM EDIT DATA PROFIL & TOMBOL UNDO */}
            <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-6 border-b border-slate-200 mb-6">
                <div>
                  <h2 className="text-base font-bold text-[#172033] flex items-center gap-2">
                    <span>Formulir Perubahan Profil</span>
                    {isDirty && (
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200">
                        Belum Disimpan
                      </span>
                    )}
                  </h2>
                  <p className="text-xs text-[#64748b] mt-0.5">
                    Perbarui rincian usaha Anda di bawah ini dan tekan Simpan.
                  </p>
                </div>

                {/* Tombol Undo di Header Form */}
                {isDirty && (
                  <button
                    type="button"
                    onClick={handleUndo}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#cbd5e1] bg-white hover:bg-slate-50 text-xs font-semibold text-[#334155] transition self-start sm:self-auto"
                    title="Batalkan seluruh editan yang belum disimpan"
                  >
                    <Undo2 className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                    <span>Batalkan Perubahan</span>
                  </button>
                )}
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label htmlFor="prof-name" className="block text-sm font-medium text-[#334155] mb-1.5">
                    Nama Bisnis / Perusahaan <span className="text-red-600">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#94a3b8]">
                      <Building2 className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <input
                      id="prof-name"
                      type="text"
                      required
                      value={profile.businessName}
                      onChange={(e) =>
                        setProfile({ ...profile, businessName: e.target.value })
                      }
                      placeholder="Nama bisnis atau nama usaha Anda"
                      className="w-full bg-white border border-[#cbd5e1] rounded-lg pl-10 pr-4 py-2.5 text-sm text-[#172033] placeholder-[#94a3b8] focus:outline-none focus:border-[#2563eb] focus:ring-4 focus:ring-[#dbeafe] transition"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="prof-email" className="block text-sm font-medium text-[#334155] mb-1.5">
                      Email Bisnis <span className="text-red-600">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#94a3b8]">
                        <Mail className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <input
                        id="prof-email"
                        type="email"
                        required
                        value={profile.businessEmail}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            businessEmail: e.target.value,
                          })
                        }
                        placeholder="email@example.com"
                        className="w-full bg-white border border-[#cbd5e1] rounded-lg pl-10 pr-4 py-2.5 text-sm text-[#172033] placeholder-[#94a3b8] focus:outline-none focus:border-[#2563eb] focus:ring-4 focus:ring-[#dbeafe] transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="prof-phone" className="block text-sm font-medium text-[#334155] mb-1.5">
                      No. Telepon / WhatsApp <span className="text-red-600">*</span>
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#94a3b8]">
                        <Phone className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <input
                        id="prof-phone"
                        type="tel"
                        required
                        value={profile.businessPhone}
                        onChange={(e) =>
                          setProfile({
                            ...profile,
                            businessPhone: e.target.value,
                          })
                        }
                        placeholder="0812xxxxxxxx"
                        className="w-full bg-white border border-[#cbd5e1] rounded-lg pl-10 pr-4 py-2.5 text-sm text-[#172033] placeholder-[#94a3b8] focus:outline-none focus:border-[#2563eb] focus:ring-4 focus:ring-[#dbeafe] transition"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="prof-address" className="block text-sm font-medium text-[#334155] mb-1.5">
                    Alamat Lengkap Bisnis
                  </label>
                  <div className="relative">
                    <div className="absolute top-3 left-3.5 pointer-events-none text-[#94a3b8]">
                      <MapPin className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <textarea
                      id="prof-address"
                      rows={3}
                      value={profile.businessAddress}
                      onChange={(e) =>
                        setProfile({
                          ...profile,
                          businessAddress: e.target.value,
                        })
                      }
                      placeholder="Alamat kantor atau lokasi operasional bisnis Anda..."
                      className="w-full bg-white border border-[#cbd5e1] rounded-lg pl-10 pr-4 py-2.5 text-sm text-[#172033] placeholder-[#94a3b8] focus:outline-none focus:border-[#2563eb] focus:ring-4 focus:ring-[#dbeafe] transition resize-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="prof-tax" className="block text-sm font-medium text-[#334155] mb-1.5">
                    NPWP Bisnis (Opsional)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#94a3b8]">
                      <FileText className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <input
                      id="prof-tax"
                      type="text"
                      value={profile.taxNumber}
                      onChange={(e) =>
                        setProfile({ ...profile, taxNumber: e.target.value })
                      }
                      placeholder="00.000.000.0-000.000"
                      className="w-full bg-white border border-[#cbd5e1] rounded-lg pl-10 pr-4 py-2.5 text-sm text-[#172033] placeholder-[#94a3b8] focus:outline-none focus:border-[#2563eb] focus:ring-4 focus:ring-[#dbeafe] transition"
                    />
                  </div>
                </div>

                {/* Footer Tombol Aksi */}
                <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-slate-200">
                  <span className="text-xs text-[#64748b] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#2563eb]" aria-hidden="true" />
                    <span>{isDirty ? "Perubahan siap disimpan" : "Data profil selaras dengan data tersimpan"}</span>
                  </span>

                  <button
                    type="submit"
                    disabled={saving || !isDirty}
                    className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-40 text-white text-sm font-semibold transition"
                  >
                    {saving ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        <span>Menyimpan...</span>
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" aria-hidden="true" />
                        <span>Simpan Profil Bisnis</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
