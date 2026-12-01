"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  FileText,
  ScrollText,
  BarChart3,
  Settings,
  User,
  Building2,
  CreditCard,
  LogOut,
  ChevronUp,
  ChevronDown,
  Menu,
  X,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

type UserInfo = {
  name: string;
  email: string;
  planCode?: string;
  isPremium?: boolean;
};

// Cache dan deduplication tingkat modul agar perpindahan halaman instan tanpa re-fetch berulang
let cachedUser: UserInfo | null = null;
let inFlightUserFetch: Promise<UserInfo | null> | null = null;

async function fetchUserSummary(forceRefresh = false): Promise<UserInfo | null> {
  if (!forceRefresh && cachedUser) {
    return cachedUser;
  }
  if (!forceRefresh && inFlightUserFetch) {
    return inFlightUserFetch;
  }

  inFlightUserFetch = fetch("/api/me")
    .then(async (res) => {
      if (!res.ok) return null;
      const data = await res.json();
      const userInfo: UserInfo = {
        name: data.name || "Pengguna",
        email: data.email || "",
        planCode: data.planCode || "FREE",
        isPremium: Boolean(data.isPremium),
      };
      cachedUser = userInfo;
      return userInfo;
    })
    .catch(() => null)
    .finally(() => {
      inFlightUserFetch = null;
    });

  return inFlightUserFetch;
}

function SidebarLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  function isActive(path: string) {
    if (path === "/dashboard") return pathname === "/dashboard";
    if (path === "/settings") return pathname.startsWith("/settings");
    return pathname.startsWith(path);
  }

  const navItemClass = (path: string) =>
    `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm transition-colors ${
      isActive(path)
        ? "bg-[#eff6ff] text-[#2563eb] font-semibold"
        : "text-[#64748b] hover:bg-slate-100 hover:text-[#172033]"
    }`;

  return (
    <div>
      {/* Menu Dashboard Utama */}
      <div className="mt-5">
        <Link href="/dashboard" onClick={onNavigate} className={navItemClass("/dashboard")}>
          <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Dashboard</span>
        </Link>
      </div>

      {/* Group 1: Business */}
      <div className="mt-6">
        <div className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
          Bisnis
        </div>
        <nav className="mt-2 space-y-1" aria-label="Menu Bisnis">
          <Link href="/customers" onClick={onNavigate} className={navItemClass("/customers")}>
            <Users className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Pelanggan</span>
          </Link>

          <Link href="/invoices" onClick={onNavigate} className={navItemClass("/invoices")}>
            <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Invoice</span>
          </Link>

          <Link href="/quotations" onClick={onNavigate} className={navItemClass("/quotations")}>
            <ScrollText className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Penawaran</span>
          </Link>

          <Link href="/reports" onClick={onNavigate} className={navItemClass("/reports")}>
            <BarChart3 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Laporan</span>
          </Link>
        </nav>
      </div>

      {/* Group 2: Account */}
      <div className="mt-6">
        <div className="px-3 text-[11px] font-semibold uppercase tracking-wider text-[#64748b]">
          Akun
        </div>
        <nav className="mt-2 space-y-1" aria-label="Menu Akun">
          <Link href="/settings" onClick={onNavigate} className={navItemClass("/settings")}>
            <Settings className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Pengaturan</span>
          </Link>
        </nav>
      </div>
    </div>
  );
}

export default function AppShell({
  children,
  title,
  subtitle,
  action,
}: {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  const router = useRouter();
  const [user, setUser] = useState<UserInfo | null>(cachedUser);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const mobileTriggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let active = true;
    void fetchUserSummary(false).then((info) => {
      if (active && info) setUser(info);
    });

    function handleSubscriptionSync() {
      void fetchUserSummary(true).then((info) => {
        if (active && info) setUser(info);
      });
    }

    window.addEventListener("subscription-changed", handleSubscriptionSync);
    return () => {
      active = false;
      window.removeEventListener("subscription-changed", handleSubscriptionSync);
    };
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(event.target as Node)) {
        setIsUserMenuOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (isUserMenuOpen) setIsUserMenuOpen(false);
        if (isMobileNavOpen) {
          setIsMobileNavOpen(false);
          mobileTriggerRef.current?.focus();
        }
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isUserMenuOpen, isMobileNavOpen]);

  async function handleLogout() {
    cachedUser = null;
    await authClient.signOut();
    router.push("/login");
    router.refresh();
  }

  const renderUserCard = (onNavigate?: () => void) => (
    <div className="relative border-t border-slate-200 pt-4" ref={onNavigate ? undefined : userMenuRef}>
      {isUserMenuOpen && !onNavigate && (
        <div className="absolute bottom-full left-0 right-0 mb-2 z-50 rounded-xl border border-slate-200 bg-white p-2 shadow-lg">
          <div className="px-3 py-2 border-b border-slate-100 mb-1">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#172033] truncate">
                {user?.name || "Pengguna"}
              </p>
              <span
                className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${
                  user?.isPremium
                    ? "bg-[#eff6ff] text-[#1d4ed8] border border-blue-200"
                    : "bg-slate-100 text-[#64748b] border border-slate-200"
                }`}
              >
                {user?.isPremium ? "PREMIUM" : "FREE"}
              </span>
            </div>
            <p className="text-[11px] text-[#64748b] truncate mt-0.5">{user?.email || ""}</p>
          </div>
          <div className="space-y-0.5">
            <Link
              href="/settings/account"
              onClick={() => setIsUserMenuOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#334155] hover:bg-slate-100 hover:text-[#172033] transition-colors"
            >
              <User className="w-3.5 h-3.5 text-[#2563eb]" aria-hidden="true" />
              <span>Pengaturan Akun</span>
            </Link>
            <Link
              href="/settings/profile"
              onClick={() => setIsUserMenuOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#334155] hover:bg-slate-100 hover:text-[#172033] transition-colors"
            >
              <Building2 className="w-3.5 h-3.5 text-[#2563eb]" aria-hidden="true" />
              <span>Profil Bisnis</span>
            </Link>
            <Link
              href="/settings/subscription"
              onClick={() => setIsUserMenuOpen(false)}
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-[#334155] hover:bg-slate-100 hover:text-[#172033] transition-colors"
            >
              <CreditCard className="w-3.5 h-3.5 text-[#2563eb]" aria-hidden="true" />
              <span>Paket & Langganan</span>
            </Link>
          </div>
          <div className="border-t border-slate-100 my-1 pt-1">
            <button
              type="button"
              onClick={() => {
                setIsUserMenuOpen(false);
                void handleLogout();
              }}
              className="flex w-full items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      )}

      {onNavigate ? (
        <div className="space-y-2">
          <div className="flex items-center gap-3 px-2 py-1">
            <div className="h-9 w-9 rounded-lg bg-[#2563eb] flex items-center justify-center font-bold text-xs text-white shrink-0">
              {user?.name ? user.name.charAt(0).toUpperCase() : "A"}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-[#172033] truncate">
                {user?.name || "Pengguna"}
              </p>
              <p className="text-xs text-[#64748b] truncate">
                {user?.isPremium ? "Paket Premium" : "Paket Free"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              onNavigate();
              void handleLogout();
            }}
            className="flex w-full items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Keluar</span>
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
          aria-expanded={isUserMenuOpen}
          className="flex w-full items-center justify-between rounded-lg p-2 hover:bg-slate-100 transition text-left focus-visible:outline-2 focus-visible:outline-[#2563eb]"
        >
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="h-9 w-9 rounded-lg bg-[#2563eb] flex items-center justify-center font-bold text-xs text-white shrink-0">
              {user?.name ? user.name.charAt(0).toUpperCase() : "A"}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-[#172033] truncate max-w-[115px]">
                {user?.name || "Pengguna"}
              </p>
              <p className="text-xs mt-0.5">
                {user?.isPremium ? (
                  <span className="text-[#2563eb] font-semibold">Premium</span>
                ) : (
                  <span className="text-[#64748b]">Paket Free</span>
                )}
              </p>
            </div>
          </div>
          {isUserMenuOpen ? (
            <ChevronDown className="h-4 w-4 text-[#64748b] shrink-0" aria-hidden="true" />
          ) : (
            <ChevronUp className="h-4 w-4 text-[#64748b] shrink-0" aria-hidden="true" />
          )}
        </button>
      )}
    </div>
  );

  return (
    <div className="flex min-h-screen flex-col md:flex-row bg-[#f8fafc] text-[#172033] font-sans">
      {/* Header Mobile */}
      <header className="md:hidden sticky top-0 z-40 flex items-center justify-between border-b border-slate-200 bg-white px-4 h-14">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563eb] text-white">
            <FileText className="h-4 w-4" aria-hidden="true" />
          </div>
          <span className="text-lg font-bold tracking-tight text-[#172033]">
            Invo<span className="text-[#2563eb]">Ger</span>
          </span>
        </Link>

        <button
          ref={mobileTriggerRef}
          type="button"
          onClick={() => setIsMobileNavOpen(true)}
          aria-expanded={isMobileNavOpen}
          aria-label="Buka menu navigasi"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#172033] hover:bg-slate-50"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
      </header>

      {/* Mobile Drawer */}
      {isMobileNavOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={() => setIsMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-white h-full border-r border-slate-200 p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-2">
                <Link
                  href="/dashboard"
                  onClick={() => setIsMobileNavOpen(false)}
                  className="flex items-center gap-2.5"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563eb] text-white">
                    <FileText className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <span className="text-lg font-bold tracking-tight text-[#172033]">
                    Invo<span className="text-[#2563eb]">Ger</span>
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => setIsMobileNavOpen(false)}
                  aria-label="Tutup menu navigasi"
                  className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#64748b] hover:bg-slate-100 hover:text-[#172033]"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              <Suspense fallback={<div className="mt-4 h-32 animate-pulse bg-slate-100 rounded-lg" />}>
                <SidebarLinks onNavigate={() => setIsMobileNavOpen(false)} />
              </Suspense>
            </div>
            {renderUserCard(() => setIsMobileNavOpen(false))}
          </aside>
        </div>
      )}

      {/* Sidebar Navigasi Kiri (Desktop) */}
      <aside className="hidden md:flex w-64 border-r border-slate-200 bg-white p-5 flex-col justify-between shrink-0 sticky top-0 h-screen">
        <div>
          <Link href="/dashboard" className="flex items-center gap-2.5 px-2 py-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2563eb] text-white">
              <FileText className="h-4 w-4" aria-hidden="true" />
            </div>
            <span className="text-lg font-bold tracking-tight text-[#172033]">
              Invo<span className="text-[#2563eb]">Ger</span>
            </span>
          </Link>

          <Suspense fallback={<div className="mt-4 h-32 animate-pulse bg-slate-100 rounded-lg" />}>
            <SidebarLinks />
          </Suspense>
        </div>

        {renderUserCard()}
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-8 lg:p-10 overflow-y-auto min-h-screen">
        <div className="mx-auto max-w-6xl w-full">
          {title && (
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between mb-6 sm:mb-8">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#172033]">
                  {title}
                </h1>
                {subtitle && (
                  <p className="mt-1 text-sm text-[#64748b]">{subtitle}</p>
                )}
              </div>
              {action && <div>{action}</div>}
            </div>
          )}

          {children}
        </div>
      </main>
    </div>
  );
}
