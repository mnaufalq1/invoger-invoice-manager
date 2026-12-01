"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  FileText,
  Check,
  ArrowRight,
  Shield,
  HelpCircle,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";

interface SubStatus {
  isPremium: boolean;
  planCode?: string;
  expiresAt?: string | null;
}

export default function PricingPage() {
  const { data: session } = useSession();
  const isLoggedIn = Boolean(session?.user);

  const [subStatus, setSubStatus] = useState<SubStatus | null>(null);
  const [loadingSub, setLoadingSub] = useState(false);
  const [upgrading, setUpgrading] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchSubscription = useCallback(async () => {
    if (!isLoggedIn) return;
    setLoadingSub(true);
    try {
      const res = await fetch("/api/subscription");
      if (res.ok) {
        const data = await res.json();
        const current = data?.currentSubscription;
        setSubStatus({
          isPremium: current?.plan?.code === "PREMIUM",
          planCode: current?.plan?.code || "FREE",
          expiresAt: current?.expiresAt || null,
        });
      }
    } catch {
      // Abaikan jika gagal memuat status opsional
    } finally {
      setLoadingSub(false);
    }
  }, [isLoggedIn]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchSubscription();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchSubscription]);

  const handleUpgrade = async () => {
    setUpgrading(true);
    setErrorMessage(null);
    setSuccessMessage(null);
    try {
      const res = await fetch("/api/subscription", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planCode: "PREMIUM" }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Gagal memproses langganan.");
      }

      const resData = await res.json();
      setSuccessMessage(
        resData.message || "Paket Premium Unlimited Anda berhasil diaktifkan."
      );
      setSubStatus((prev) => ({
        ...prev,
        isPremium: true,
        planCode: "PREMIUM",
        expiresAt: resData.subscription?.expiresAt || null,
      }));

      window.dispatchEvent(new Event("subscription-changed"));
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : "Terjadi kesalahan saat aktivasi."
      );
    } finally {
      setUpgrading(false);
    }
  };

  const isPremiumUser = subStatus?.isPremium ?? false;

  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#172033] flex flex-col selection:bg-[#2563eb] selection:text-white">
      {/* NAVBAR PUBLIK */}
      <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-lg bg-[#2563eb] flex items-center justify-center text-white">
              <FileText className="w-5 h-5" aria-hidden="true" />
            </div>
            <span className="text-xl font-bold tracking-tight text-[#172033]">
              Invo<span className="text-[#2563eb]">Ger</span>
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-[#64748b]" aria-label="Navigasi Utama">
            <Link href="/#fitur" className="hover:text-[#172033] transition-colors">
              Fitur
            </Link>
            <Link href="/#cara-kerja" className="hover:text-[#172033] transition-colors">
              Cara Kerja
            </Link>
            <Link href="/pricing" className="text-[#2563eb] font-semibold">
              Harga
            </Link>
            <Link href="/#faq" className="hover:text-[#172033] transition-colors">
              FAQ
            </Link>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            {isLoggedIn ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 text-sm font-semibold bg-[#2563eb] hover:bg-[#1d4ed8] text-white px-4 py-2 rounded-lg transition-colors"
              >
                <span>Buka Dashboard</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-sm font-medium text-[#334155] hover:text-[#172033] px-3.5 py-2 rounded-lg hover:bg-slate-100 transition-colors"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  className="text-sm font-semibold bg-[#2563eb] hover:bg-[#1d4ed8] text-white px-4 py-2 rounded-lg transition-colors"
                >
                  Buat Akun Gratis
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* HERO SECTION PRICING */}
        <section className="pt-14 pb-12 md:pt-18 md:pb-14 text-center">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-[#172033] leading-tight">
              Pilihan Paket yang Jelas untuk Kebutuhan Bisnis Anda
            </h1>

            <p className="mt-4 text-base sm:text-lg text-[#64748b] max-w-2xl mx-auto leading-relaxed">
              Mulai gratis untuk bisnis pemula, atau aktifkan Premium untuk pembuatan invoice dan penawaran tanpa batas kuota bulanan.
            </p>

            {isLoggedIn && (
              <div className="mt-6 inline-flex flex-wrap items-center justify-center gap-2 px-4 py-2 rounded-lg bg-white border border-slate-200 text-xs text-[#334155]">
                <span
                  className={`w-2 h-2 rounded-full ${
                    isPremiumUser ? "bg-[#2563eb]" : "bg-emerald-600"
                  }`}
                  aria-hidden="true"
                />
                <span>
                  Masuk sebagai:{" "}
                  <strong className="text-[#172033]">
                    {session?.user?.name || session?.user?.email}
                  </strong>
                </span>
                <span className="text-slate-300">|</span>
                <span className="text-[#64748b]">
                  Paket Anda:{" "}
                  <strong className={isPremiumUser ? "text-[#2563eb]" : "text-emerald-700"}>
                    {loadingSub ? "Memeriksa..." : isPremiumUser ? "Premium Unlimited" : "Starter Free"}
                  </strong>
                </span>
                <span className="text-slate-300">|</span>
                <Link
                  href="/settings/subscription"
                  className="text-[#2563eb] hover:text-[#1d4ed8] font-semibold underline"
                >
                  Pengaturan Kuota
                </Link>
              </div>
            )}

            {/* NOTIFIKASI SUKSES / ERROR LANGSUNG DI TEMPAT */}
            {successMessage && (
              <div
                role="status"
                className="mt-6 max-w-xl mx-auto p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm flex items-center justify-center gap-3"
              >
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" aria-hidden="true" />
                <span>{successMessage}</span>
              </div>
            )}

            {errorMessage && (
              <div
                role="alert"
                className="mt-6 max-w-xl mx-auto p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-center justify-center gap-3"
              >
                <span>{errorMessage}</span>
              </div>
            )}
          </div>
        </section>

        {/* KARTU KOMPARASI PAKET */}
        <section className="pb-16 md:pb-20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
              {/* KARTU FREE */}
              <div className="rounded-xl border border-slate-200 bg-white p-7 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#64748b] uppercase tracking-wider">
                      Paket Dasar
                    </span>
                    {isLoggedIn && !isPremiumUser ? (
                      <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md">
                        Paket Aktif Saat Ini
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-md">
                        Gratis Selamanya
                      </span>
                    )}
                  </div>

                  <h2 className="text-2xl font-bold text-[#172033] mt-3">Starter Free</h2>
                  <p className="text-sm text-[#64748b] mt-1 leading-relaxed">
                    Cocok bagi freelancer, konsultan, atau bisnis rintisan yang baru memulai penagihan.
                  </p>

                  <div className="mt-6 pb-6 border-b border-slate-100">
                    <span className="text-4xl font-extrabold text-[#172033] tabular-nums">Rp 0</span>
                    <span className="text-sm font-medium text-[#64748b]"> / bulan</span>
                  </div>

                  <div className="mt-6 space-y-3.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#64748b]">
                      Fitur yang didapatkan:
                    </p>
                    <ul className="space-y-3 text-sm text-[#334155]">
                      <li className="flex items-center gap-2.5">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                        <span><strong>10 Dokumen Invoice</strong> per bulan</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                        <span><strong>10 Dokumen Penawaran</strong> per bulan</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                        <span>Cetak &amp; Download Dokumen PDF A4</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                        <span>Pencatatan Pembayaran &amp; Sisa Piutang</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Check className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                        <span>Manajemen Pelanggan &amp; Laporan Bisnis</span>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-100">
                  {isLoggedIn ? (
                    <Link
                      href="/dashboard"
                      className="w-full inline-flex items-center justify-center py-2.5 px-4 rounded-lg text-sm font-semibold border border-[#cbd5e1] bg-white hover:bg-slate-50 text-[#172033] transition-colors"
                    >
                      Buka Dashboard
                    </Link>
                  ) : (
                    <Link
                      href="/register"
                      className="w-full inline-flex items-center justify-center py-2.5 px-4 rounded-lg text-sm font-semibold border border-[#cbd5e1] bg-white hover:bg-slate-50 text-[#172033] transition-colors"
                    >
                      Daftar Akun Gratis
                    </Link>
                  )}
                </div>
              </div>

              {/* KARTU PREMIUM */}
              <div className="rounded-xl border-2 border-[#2563eb] bg-white p-7 sm:p-8 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#2563eb] uppercase tracking-wider">
                      Tanpa Batas Kuota
                    </span>
                    {isPremiumUser && (
                      <span className="text-xs font-semibold bg-[#eff6ff] text-[#1d4ed8] border border-blue-200 px-2.5 py-1 rounded-md inline-flex items-center gap-1">
                        <Check className="w-3.5 h-3.5" aria-hidden="true" /> Paket Anda Aktif
                      </span>
                    )}
                  </div>

                  <h2 className="text-2xl font-bold text-[#172033] mt-3">
                    Premium Unlimited
                  </h2>
                  <p className="text-sm text-[#64748b] mt-1 leading-relaxed">
                    Untuk bisnis, agensi, toko, dan UMKM yang membutuhkan pembuatan dokumen tanpa batas kuota bulanan.
                  </p>

                  <div className="mt-6 pb-6 border-b border-slate-100">
                    <span className="text-4xl font-extrabold text-[#172033] tabular-nums">
                      Rp 29.000
                    </span>
                    <span className="text-sm font-medium text-[#64748b]"> / bulan</span>
                  </div>

                  <div className="mt-6 space-y-3.5">
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#2563eb]">
                      Semua fitur Free, ditambah:
                    </p>
                    <ul className="space-y-3 text-sm text-[#334155]">
                      <li className="flex items-center gap-2.5">
                        <Check className="w-4 h-4 text-[#2563eb] shrink-0" aria-hidden="true" />
                        <span className="font-semibold text-[#172033]">
                          Unlimited Invoice (Tanpa Batas Kuota)
                        </span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Check className="w-4 h-4 text-[#2563eb] shrink-0" aria-hidden="true" />
                        <span className="font-semibold text-[#172033]">
                          Unlimited Penawaran (Tanpa Batas Kuota)
                        </span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Check className="w-4 h-4 text-[#2563eb] shrink-0" aria-hidden="true" />
                        <span>Konversi Penawaran ke Invoice 1-Klik</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Check className="w-4 h-4 text-[#2563eb] shrink-0" aria-hidden="true" />
                        <span>Laporan Omzet Lengkap &amp; Export PDF</span>
                      </li>
                      <li className="flex items-center gap-2.5">
                        <Check className="w-4 h-4 text-[#2563eb] shrink-0" aria-hidden="true" />
                        <span>Dukungan Teknis Prioritas</span>
                      </li>
                    </ul>
                  </div>
                </div>

                <div className="mt-8 pt-6 border-t border-slate-100">
                  {!isLoggedIn ? (
                    <Link
                      href="/register?plan=premium"
                      className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-sm font-semibold bg-[#2563eb] hover:bg-[#1d4ed8] text-white transition-colors"
                    >
                      <span>Mulai Berlangganan Premium</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  ) : isPremiumUser ? (
                    <div className="space-y-2.5">
                      <button
                        type="button"
                        onClick={handleUpgrade}
                        disabled={upgrading}
                        className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold bg-[#2563eb] hover:bg-[#1d4ed8] text-white transition-colors disabled:opacity-60"
                      >
                        {upgrading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                            <span>Memproses Perpanjangan...</span>
                          </>
                        ) : (
                          <span>Perpanjang +30 Hari (Rp 29.000)</span>
                        )}
                      </button>
                      <Link
                        href="/dashboard"
                        className="w-full inline-flex items-center justify-center py-2.5 px-4 rounded-lg text-xs font-semibold border border-[#cbd5e1] bg-white hover:bg-slate-50 text-[#334155] transition-colors"
                      >
                        Buka Dashboard
                      </Link>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={handleUpgrade}
                      disabled={upgrading}
                      className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-sm font-semibold bg-[#2563eb] hover:bg-[#1d4ed8] text-white transition-colors disabled:opacity-60"
                    >
                      {upgrading ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                          <span>Mengaktifkan Premium...</span>
                        </>
                      ) : (
                        <span>Aktifkan Premium Sekarang (Rp 29.000)</span>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* TABEL PERBANDINGAN FITUR LENGKAP */}
        <section className="py-16 border-t border-slate-200 bg-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-10">
              <h2 className="text-2xl font-bold text-[#172033]">Perbandingan Fitur Terperinci</h2>
              <p className="text-sm text-[#64748b] mt-1">
                Perbedaan fasilitas antara Starter Free dan Premium Unlimited.
              </p>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white overflow-hidden">
              <div className="grid grid-cols-3 bg-slate-50 p-4 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-[#64748b]">
                <div>Fitur</div>
                <div className="text-center">Starter Free</div>
                <div className="text-center text-[#2563eb]">Premium Unlimited</div>
              </div>

              <div className="divide-y divide-slate-200 text-xs sm:text-sm">
                <div className="grid grid-cols-3 p-4 items-center">
                  <span className="font-medium text-[#172033]">Kuota Invoice Bulanan</span>
                  <span className="text-center text-[#64748b]">10 dokumen</span>
                  <span className="text-center text-emerald-700 font-semibold">Tanpa Batas</span>
                </div>

                <div className="grid grid-cols-3 p-4 items-center">
                  <span className="font-medium text-[#172033]">Kuota Penawaran Harga</span>
                  <span className="text-center text-[#64748b]">10 dokumen</span>
                  <span className="text-center text-emerald-700 font-semibold">Tanpa Batas</span>
                </div>

                <div className="grid grid-cols-3 p-4 items-center">
                  <span className="font-medium text-[#172033]">Cetak &amp; Unduh File PDF A4</span>
                  <span className="text-center text-emerald-700 font-semibold">Tersedia</span>
                  <span className="text-center text-emerald-700 font-semibold">Tersedia</span>
                </div>

                <div className="grid grid-cols-3 p-4 items-center">
                  <span className="font-medium text-[#172033]">Konversi Penawaran ke Invoice</span>
                  <span className="text-center text-emerald-700 font-semibold">Tersedia</span>
                  <span className="text-center text-emerald-700 font-semibold">Tersedia</span>
                </div>

                <div className="grid grid-cols-3 p-4 items-center">
                  <span className="font-medium text-[#172033]">Riwayat Pembayaran &amp; Piutang</span>
                  <span className="text-center text-emerald-700 font-semibold">Tersedia</span>
                  <span className="text-center text-emerald-700 font-semibold">Tersedia</span>
                </div>

                <div className="grid grid-cols-3 p-4 items-center">
                  <span className="font-medium text-[#172033]">Laporan Finansial &amp; Export PDF</span>
                  <span className="text-center text-[#64748b]">Dasar</span>
                  <span className="text-center text-[#2563eb] font-semibold">Lengkap</span>
                </div>

                <div className="grid grid-cols-3 p-4 items-center">
                  <span className="font-medium text-[#172033]">Dukungan Pengguna</span>
                  <span className="text-center text-[#64748b]">Standar</span>
                  <span className="text-center text-[#2563eb] font-semibold">Prioritas</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ SECTION SINGKAT */}
        <section className="py-16 border-t border-slate-200 bg-[#f8fafc]">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-10">
              <h2 className="text-2xl font-bold text-[#172033]">Pertanyaan Seputar Harga</h2>
              <p className="text-sm text-[#64748b] mt-1">
                Jawaban singkat mengenai kuota dan perpanjangan paket.
              </p>
            </div>

            <div className="space-y-4">
              <div className="p-5 rounded-xl bg-white border border-slate-200">
                <h3 className="text-sm font-semibold text-[#172033] flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-[#2563eb] shrink-0" aria-hidden="true" />
                  <span>Apakah paket Free memiliki masa kedaluwarsa?</span>
                </h3>
                <p className="mt-2 text-sm text-[#64748b] pl-6 leading-relaxed">
                  Tidak ada. Anda dapat menggunakan paket Free selamanya dengan jatah 10 invoice dan 10 penawaran yang diperbarui setiap awal bulan kalender (UTC).
                </p>
              </div>

              <div className="p-5 rounded-xl bg-white border border-slate-200">
                <h3 className="text-sm font-semibold text-[#172033] flex items-center gap-2">
                  <Shield className="w-4 h-4 text-[#2563eb] shrink-0" aria-hidden="true" />
                  <span>Bagaimana cara memperpanjang masa aktif Premium?</span>
                </h3>
                <p className="mt-2 text-sm text-[#64748b] pl-6 leading-relaxed">
                  Anda dapat langsung menekan tombol perpanjang di halaman Harga ini atau melalui menu Pengaturan &gt; Paket &amp; Langganan. Masa aktif otomatis bertambah +30 hari.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER PUBLIK */}
      <footer className="border-t border-slate-200 py-8 bg-white text-center text-xs text-[#64748b]">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>&copy; 2026 InvoGer. Hak cipta dilindungi undang-undang.</p>
          <div className="flex items-center gap-6">
            <Link href="/terms" className="hover:text-[#172033] transition-colors">
              Syarat &amp; Ketentuan
            </Link>
            <Link href="/privacy" className="hover:text-[#172033] transition-colors">
              Kebijakan Privasi
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
