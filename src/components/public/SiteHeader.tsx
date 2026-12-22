"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X, ShieldCheck } from "lucide-react";
import { SCHOOL_INFO } from "@/lib/constants";

const NAV_LINKS = [
  { href: "/#about", label: "About" },
  { href: "/#branches", label: "Branches" },
  { href: "/announcements", label: "Announcements" },
  { href: "/#screening", label: "Screening" },
  { href: "/status", label: "Check Status" },
  { href: "/#contact", label: "Contact" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[#c99a2e]/25 bg-white/95 backdrop-blur-md no-print">
      <div className="bg-[#063723] text-white text-xs py-1.5 px-4">
        <div className="mx-auto max-w-7xl flex flex-wrap items-center justify-between gap-2">
          <span className="font-arabic text-sm text-[#e7c976] tracking-wide">
            {SCHOOL_INFO.arabicName}
          </span>
          <span className="hidden sm:inline text-emerald-100/90">
            Two Branches: Sani Mai Nagge (Main) &bull; Goran Dutse (Second)
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 min-w-0 group">
            <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full ring-2 ring-[#c99a2e]/70 shadow-sm bg-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={SCHOOL_INFO.logoPath}
                alt={`${SCHOOL_INFO.name} Logo`}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
            </div>
            <div className="min-w-0">
              <p className="font-display text-sm sm:text-base font-bold text-[#063723] leading-tight truncate">
                Muassasatu Sheikh Muhammad Rabiu
              </p>
              <p className="text-[11px] sm:text-xs font-semibold uppercase tracking-[0.14em] text-[#9e7419] truncate">
                Littahfizul Quran
              </p>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-6">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-[#1b3a2b] hover:text-[#0b4f32] transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3 shrink-0">
            <Link
              href="/apply"
              className="rounded-lg bg-[#0b4f32] px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-[#063723] transition-colors"
            >
              Apply Now
            </Link>
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#c99a2e] bg-[#fbf6e6] px-3.5 py-2.5 text-sm font-semibold text-[#6b4f10] hover:bg-[#f5e7bd] transition-colors"
            >
              <ShieldCheck className="h-4 w-4" />
              Admin
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center rounded-lg border border-emerald-900/15 p-2 text-[#063723] hover:bg-emerald-50"
            aria-label="Toggle navigation menu"
          >
            {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="lg:hidden border-t border-emerald-900/10 bg-white px-4 py-4 shadow-lg">
          <div className="flex flex-col space-y-2">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#0f2419] hover:bg-emerald-50 hover:text-[#0b4f32]"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-3 border-t border-emerald-900/10 grid grid-cols-2 gap-2">
              <Link
                href="/apply"
                onClick={() => setOpen(false)}
                className="rounded-lg bg-[#0b4f32] px-4 py-2.5 text-center text-sm font-semibold text-white"
              >
                Apply Now
              </Link>
              <Link
                href="/login"
                onClick={() => setOpen(false)}
                className="rounded-lg border border-[#c99a2e] bg-[#fbf6e6] px-4 py-2.5 text-center text-sm font-semibold text-[#6b4f10]"
              >
                Admin Login
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
