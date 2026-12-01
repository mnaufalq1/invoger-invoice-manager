"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Building2,
  User,
  CreditCard,
  ChevronRight,
  Shield,
  LogOut,
} from "lucide-react";
import AppShell from "@/components/app-shell";
import { authClient } from "@/lib/auth-client";

type SubscriptionInfo = {
  planCode: string;
  isPremium: boolean;
};

export default function SettingsIndexPage() {
  const router = useRouter();
  const [user, setUser] = useState<{ name: string; email: string } | null>(null);
  const [subscription, setSubscription] = useState<SubscriptionInfo | null>(null);

  const loadData = useCallback(async () => {
    try {
      const res = await fetch("/api/me");
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      if (res.ok) {
        const data = await res.json();
        const isUserPremium = Boolean(data.isPremium);

        setUser({
          name: data.name || "Pengguna",
          email: data.email || "",
        });
        setSubscription({
          planCode: data.planCode || "FREE",
          isPremium: isUserPremium,
        });
      }
    } catch {
      // fallback
    }
  }, [router]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadData();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadData]);

  async function handleLogout() {
    await authClient.signOut();
    router.push("/login");
  }

  const isPremium = subscription?.isPremium ?? false;

  return (
    <AppShell
      title="Pengaturan"
      subtitle="Kelola profil bisnis, preferensi akun & keamanan, serta paket langganan Anda."
    >
      <div className="max-w-3xl mx-auto space-y-6">
        {/* LIST MENU PENGATURAN */}
        <div className="rounded-xl border border-slate-200 bg-white divide-y divide-slate-200 overflow-hidden">
          {/* Menu 1: Profil Bisnis */}
          <Link
            href="/settings/profile"
            className="flex items-center justify-between p-5 sm:p-6 hover:bg-slate-50 transition group"
          >
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-lg bg-[#eff6ff] border border-blue-200 flex items-center justify-center text-[#2563eb] shrink-0">
                <Building2 className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#172033] group-hover:text-[#2563eb] transition-colors">
                  Profil Bisnis
                </h2>
                <p className="text-xs text-[#64748b] mt-1 leading-relaxed">
                  Nama usaha, email bisnis, kontak telepon, alamat lengkap, dan NPWP untuk dokumen tagihan resmi.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 pl-4 shrink-0">
              <span className="text-xs font-semibold text-[#64748b] group-hover:text-[#172033] transition hidden sm:inline">
                Atur
              </span>
              <ChevronRight className="w-5 h-5 text-[#64748b] group-hover:text-[#172033] transition" aria-hidden="true" />
            </div>
          </Link>

          {/* Menu 2: Akun & Keamanan */}
          <Link
            href="/settings/account"
            className="flex items-center justify-between p-5 sm:p-6 hover:bg-slate-50 transition group"
          >
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-lg bg-[#eff6ff] border border-blue-200 flex items-center justify-center text-[#2563eb] shrink-0">
                <User className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-base font-bold text-[#172033] group-hover:text-[#2563eb] transition-colors">
                  Pengaturan Akun &amp; Keamanan
                </h2>
                <p className="text-xs text-[#64748b] mt-1 leading-relaxed">
                  Informasi akun pemilik, email login terdaftar, dan ganti kata sandi login Anda.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 pl-4 shrink-0">
              <span className="text-xs font-semibold text-[#64748b] group-hover:text-[#172033] transition hidden sm:inline">
                Atur
              </span>
              <ChevronRight className="w-5 h-5 text-[#64748b] group-hover:text-[#172033] transition" aria-hidden="true" />
            </div>
          </Link>

          {/* Menu 3: Paket & Langganan */}
          <Link
            href="/settings/subscription"
            className="flex items-center justify-between p-5 sm:p-6 hover:bg-slate-50 transition group"
          >
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-lg bg-[#eff6ff] border border-blue-200 flex items-center justify-center text-[#2563eb] shrink-0">
                <CreditCard className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-base font-bold text-[#172033] group-hover:text-[#2563eb] transition-colors">
                    Paket &amp; Langganan
                  </h2>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                      isPremium
                        ? "bg-[#eff6ff] text-[#1d4ed8] border border-blue-200"
                        : "bg-slate-100 text-[#64748b] border border-slate-200"
                    }`}
                  >
                    {isPremium ? "PREMIUM" : "FREE"}
                  </span>
                </div>
                <p className="text-xs text-[#64748b] mt-1 leading-relaxed">
                  Status paket aktif, pantau pemakaian kuota bulanan invoice &amp; penawaran, serta opsi upgrade.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 pl-4 shrink-0">
              <span className="text-xs font-semibold text-[#64748b] group-hover:text-[#172033] transition hidden sm:inline">
                Kelola
              </span>
              <ChevronRight className="w-5 h-5 text-[#64748b] group-hover:text-[#172033] transition" aria-hidden="true" />
            </div>
          </Link>
        </div>

        {/* Sesi & Logout */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-sm font-bold text-[#172033]">
              <Shield className="w-4 h-4 text-emerald-600" aria-hidden="true" />
              <span>Sesi Pengguna Aktif</span>
            </div>
            <p className="text-xs text-[#64748b] mt-1">
              Masuk sebagai <strong className="text-[#172033]">{user?.name || "Pengguna"}</strong> ({user?.email || "-"})
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg border border-red-200 bg-red-50 text-red-700 hover:bg-red-100 text-xs font-semibold transition"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Keluar Akun</span>
          </button>
        </div>
      </div>
    </AppShell>
  );
}
