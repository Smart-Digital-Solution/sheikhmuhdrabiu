"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Activity,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  Download,
  FileBarChart2,
  FileCheck2,
  Globe,
  LayoutDashboard,
  LogOut,
  MapPin,
  Megaphone,
  Menu,
  Shield,
  UserCog,
  UserPlus,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { ROLE_LABELS, SCHOOL_INFO } from "@/lib/constants";
import type { AdminProfile } from "@/types/database";

const ICONS = {
  dashboard: LayoutDashboard,
  users: Users,
  applications: FileCheck2,
  branch: MapPin,
  branches: Building2,
  admins: UserCog,
  heads: Shield,
  announcements: Megaphone,
  screening: CalendarDays,
  reports: FileBarChart2,
  export: Download,
  logs: Activity,
  settings: Globe,
  security: Shield,
  accepted: CheckCircle2,
  pending: Clock,
  declined: XCircle,
  addStudent: UserPlus,
};

export interface NavItem {
  label: string;
  href: string;
  icon: keyof typeof ICONS;
}

interface DashboardShellProps {
  admin: AdminProfile;
  navItems: NavItem[];
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function DashboardShell({
  admin,
  navItems,
  title,
  subtitle,
  children,
}: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }

  function isActive(href: string) {
    if (href.includes("?")) return false;
    if (
      href === "/admin/super" ||
      href === "/admin/branches/sani-mai-nagge" ||
      href === "/admin/branches/goran-dutse"
    ) {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const SidebarContent = (
    <div className="flex h-full flex-col bg-[#063723] text-emerald-50">
      <div className="flex items-center gap-3 px-5 py-5 border-b border-emerald-800/70">
        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-full ring-2 ring-[#c99a2e] bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={SCHOOL_INFO.logoPath}
            alt="Logo"
            className="h-full w-full object-cover"
          />
        </div>
        <div className="min-w-0">
          <p className="font-display text-sm font-bold text-white truncate">
            MSMR Tahfiz Portal
          </p>
          <p className="text-[11px] text-[#e7c976] font-medium truncate">
            {admin.branch ? admin.branch.short_name : "Central Administration"}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden ml-auto rounded-lg p-1 text-emerald-200 hover:bg-white/10"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
        {navItems.map((item) => {
          const Icon = ICONS[item.icon];
          const active = isActive(item.href);
          return (
            <Link
              key={item.href + item.label}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-[#c99a2e] text-[#063723] font-bold shadow-sm"
                  : "text-emerald-100/85 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-emerald-800/70 p-4 space-y-3">
        <div className="rounded-xl bg-[#0b4f32] px-3 py-2.5">
          <p className="text-xs font-bold text-white truncate">{admin.full_name}</p>
          <p className="text-[11px] text-[#e7c976]">{ROLE_LABELS[admin.role]}</p>
        </div>
        <button
          type="button"
          disabled={loggingOut}
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 rounded-xl border border-emerald-700 bg-white/5 px-3 py-2.5 text-xs font-semibold text-emerald-100 hover:bg-rose-600/20 hover:border-rose-400/50 hover:text-rose-100 transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          {loggingOut ? "Signing Out..." : "Logout"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#f4f7f5]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-68 shrink-0 sticky top-0 h-screen no-print">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex no-print">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 border-b border-emerald-900/10 bg-white/95 backdrop-blur-sm px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden rounded-lg border border-slate-200 p-2 text-[#063723] hover:bg-emerald-50"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-xl font-bold text-[#063723] truncate">
                {title}
              </h1>
              {subtitle && (
                <p className="text-xs text-slate-500 truncate">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/"
              target="_blank"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-emerald-50 hover:text-[#0b4f32]"
            >
              <Globe className="h-3.5 w-3.5" />
              Public Site
            </Link>
            <div className="hidden md:flex flex-col items-end">
              <span className="text-xs font-bold text-[#063723]">
                {admin.full_name}
              </span>
              <span className="text-[11px] font-medium text-[#9e7419]">
                {ROLE_LABELS[admin.role]}
                {admin.branch ? ` • ${admin.branch.code}` : " • Global"}
              </span>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
