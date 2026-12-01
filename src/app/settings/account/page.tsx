"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  User,
  Mail,
  KeyRound,
  Shield,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import AppShell from "@/components/app-shell";
import { authClient } from "@/lib/auth-client";
import { PasswordInput } from "@/components/ui/password-input";

export default function AccountSettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [loading, setLoading] = useState(true);

  // Password state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const loadUserData = useCallback(async () => {
    try {
      const res = await fetch("/api/me");
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      if (res.ok) {
        const data = await res.json();
        setUser({
          name: data.name || "Pengguna",
          email: data.email || "",
        });
      }
    } catch {
      // fallback
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadUserData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadUserData]);

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setPasswordMsg(null);

    if (newPassword.length < 8) {
      setPasswordMsg({
        type: "error",
        text: "Kata sandi baru minimal 8 karakter.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordMsg({
        type: "error",
        text: "Konfirmasi kata sandi baru tidak cocok.",
      });
      return;
    }

    setSavingPassword(true);
    try {
      const res = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: false,
      });

      if (res.error) {
        setPasswordMsg({
          type: "error",
          text: res.error.message || "Gagal mengubah kata sandi. Periksa kata sandi saat ini.",
        });
      } else {
        setPasswordMsg({
          type: "success",
          text: "Kata sandi berhasil diperbarui!",
        });
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      }
    } catch {
      setPasswordMsg({
        type: "error",
        text: "Terjadi kesalahan saat memproses perubahan kata sandi.",
      });
    } finally {
      setSavingPassword(false);
    }
  }

  return (
    <AppShell
      title="Pengaturan Akun & Keamanan"
      subtitle="Kelola data akun personal Anda dan amankan akses masuk aplikasi."
    >
      <div className="max-w-3xl mx-auto space-y-6">
        <Link
          href="/settings"
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#cbd5e1] bg-white px-3 py-1.5 text-xs font-semibold text-[#334155] hover:bg-slate-50 hover:text-[#172033] transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Kembali ke Pengaturan</span>
        </Link>

        {/* Informasi Akun */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex items-center gap-3 pb-6 border-b border-slate-200 mb-6">
            <div className="w-10 h-10 rounded-lg bg-[#eff6ff] border border-blue-200 flex items-center justify-center text-[#2563eb] shrink-0">
              <User className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#172033]">Informasi Akun Pemilik</h2>
              <p className="text-xs text-[#64748b]">
                Informasi identitas akun yang digunakan untuk masuk ke InvoGer.
              </p>
            </div>
          </div>

          {loading ? (
            <div className="py-6 flex items-center justify-center gap-3 text-[#64748b]">
              <Loader2 className="w-5 h-5 animate-spin text-[#2563eb]" aria-hidden="true" />
              <p className="text-sm">Memuat profil akun...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-[#f8fafc] border border-slate-200">
                <span className="text-xs text-[#64748b] font-medium">Nama Lengkap</span>
                <p className="text-sm font-semibold text-[#172033] mt-1 flex items-center gap-2">
                  <User className="w-4 h-4 text-[#64748b]" aria-hidden="true" />
                  <span>{user?.name || "-"}</span>
                </p>
              </div>

              <div className="p-4 rounded-lg bg-[#f8fafc] border border-slate-200">
                <span className="text-xs text-[#64748b] font-medium">Alamat Email Terdaftar</span>
                <p className="text-sm font-semibold text-[#172033] mt-1 flex items-center gap-2">
                  <Mail className="w-4 h-4 text-[#64748b]" aria-hidden="true" />
                  <span>{user?.email || "-"}</span>
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Ganti Kata Sandi */}
        <div className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
          <div className="flex items-center gap-3 pb-6 border-b border-slate-200 mb-6">
            <div className="w-10 h-10 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 shrink-0">
              <KeyRound className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#172033]">Ganti Kata Sandi</h2>
              <p className="text-xs text-[#64748b]">
                Gunakan kombinasi sandi yang aman minimal 8 karakter.
              </p>
            </div>
          </div>

          {passwordMsg && (
            <div
              role={passwordMsg.type === "error" ? "alert" : "status"}
              className={`p-4 rounded-lg flex items-center gap-3 text-sm mb-6 ${
                passwordMsg.type === "success"
                  ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                  : "bg-red-50 text-red-700 border border-red-200"
              }`}
            >
              {passwordMsg.type === "success" ? (
                <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
              ) : (
                <AlertCircle className="w-5 h-5 shrink-0" aria-hidden="true" />
              )}
              <span>{passwordMsg.text}</span>
            </div>
          )}

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label htmlFor="acc-current-password" className="block text-sm font-medium text-[#334155] mb-1.5">
                Kata Sandi Saat Ini <span className="text-red-600">*</span>
              </label>
              <PasswordInput
                id="acc-current-password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Masukkan kata sandi saat ini"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="acc-new-password" className="block text-sm font-medium text-[#334155] mb-1.5">
                  Kata Sandi Baru <span className="text-red-600">*</span>
                </label>
                <PasswordInput
                  id="acc-new-password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Minimal 8 karakter"
                />
              </div>

              <div>
                <label htmlFor="acc-confirm-password" className="block text-sm font-medium text-[#334155] mb-1.5">
                  Konfirmasi Sandi Baru <span className="text-red-600">*</span>
                </label>
                <PasswordInput
                  id="acc-confirm-password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ulangi sandi baru"
                />
              </div>
            </div>

            <div className="pt-4 flex items-center justify-end">
              <button
                type="submit"
                disabled={savingPassword}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563eb] hover:bg-[#1d4ed8] disabled:opacity-50 text-white text-sm font-semibold transition"
              >
                {savingPassword ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Memperbarui...</span>
                  </>
                ) : (
                  <>
                    <Shield className="w-4 h-4" aria-hidden="true" />
                    <span>Perbarui Kata Sandi</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
