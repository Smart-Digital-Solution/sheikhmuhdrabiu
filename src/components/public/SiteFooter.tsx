import Link from "next/link";
import { Mail, MapPin, Phone, Globe, MessageCircle } from "lucide-react";
import { SCHOOL_INFO } from "@/lib/constants";
import type { Branch, WebsiteSettings } from "@/types/database";

interface SiteFooterProps {
  settings: WebsiteSettings;
  branches: Branch[];
}

export function SiteFooter({ settings, branches }: SiteFooterProps) {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-[#063723] text-emerald-50 no-print">
      <div className="gold-divider" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          <div className="lg:col-span-1">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-14 w-14 overflow-hidden rounded-full ring-2 ring-[#c99a2e] bg-white shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={SCHOOL_INFO.logoPath}
                  alt="School Logo"
                  className="h-full w-full object-cover"
                />
              </div>
              <div>
                <p className="font-display text-base font-bold text-white leading-snug">
                  {settings.school_name}
                </p>
                <p className="font-arabic text-base text-[#e7c976] mt-0.5">
                  {SCHOOL_INFO.arabicTagline}
                </p>
              </div>
            </div>
            <p className="text-sm text-emerald-100/80 leading-relaxed">
              Dedicated to complete memorization of the Glorious Qur&apos;an in one
              year with sound Tajweed, discipline, and Islamic character across both
              official branches.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#e7c976] mb-4">
              Quick Links
            </h3>
            <ul className="space-y-2.5 text-sm text-emerald-100/85">
              <li>
                <Link href="/#about" className="hover:text-[#e7c976] transition-colors">
                  About the School
                </Link>
              </li>
              <li>
                <Link href="/apply" className="hover:text-[#e7c976] transition-colors">
                  Online Admission Application
                </Link>
              </li>
              <li>
                <Link href="/status" className="hover:text-[#e7c976] transition-colors">
                  Check Admission Status
                </Link>
              </li>
              <li>
                <Link href="/announcements" className="hover:text-[#e7c976] transition-colors">
                  Announcements &amp; Screening
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#e7c976] transition-colors">
                  Administrator Login Portal
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#e7c976] mb-4">
              Our Two Branches
            </h3>
            <div className="space-y-4 text-sm text-emerald-100/85">
              {branches.map((branch) => (
                <div key={branch.slug}>
                  <p className="font-semibold text-white">{branch.name}</p>
                  <p className="flex items-start gap-2 mt-1 text-xs text-emerald-100/75">
                    <MapPin className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[#c99a2e]" />
                    <span>{branch.address}</span>
                  </p>
                  {branch.phone && (
                    <p className="flex items-center gap-2 mt-1 text-xs text-emerald-100/75">
                      <Phone className="h-3.5 w-3.5 shrink-0 text-[#c99a2e]" />
                      <span>{branch.phone}</span>
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#e7c976] mb-4">
              Contact &amp; Connect
            </h3>
            <div className="space-y-2.5 text-sm text-emerald-100/85">
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#c99a2e]" />
                <span>{settings.contact_email || SCHOOL_INFO.defaultContactEmail}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#c99a2e]" />
                <span>{settings.contact_phone || SCHOOL_INFO.defaultContactPhone}</span>
              </p>
              <div className="flex flex-wrap gap-2 pt-3">
                {settings.facebook_url && (
                  <a
                    href={settings.facebook_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#c99a2e]/40 px-3 py-1.5 text-xs font-medium text-[#e7c976] hover:bg-[#c99a2e] hover:text-[#063723] transition-colors"
                  >
                    <Globe className="h-3.5 w-3.5" />
                    Facebook
                  </a>
                )}
                {settings.instagram_url && (
                  <a
                    href={settings.instagram_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#c99a2e]/40 px-3 py-1.5 text-xs font-medium text-[#e7c976] hover:bg-[#c99a2e] hover:text-[#063723] transition-colors"
                  >
                    <Globe className="h-3.5 w-3.5" />
                    Instagram
                  </a>
                )}
                {settings.youtube_url && (
                  <a
                    href={settings.youtube_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#c99a2e]/40 px-3 py-1.5 text-xs font-medium text-[#e7c976] hover:bg-[#c99a2e] hover:text-[#063723] transition-colors"
                  >
                    <Globe className="h-3.5 w-3.5" />
                    YouTube
                  </a>
                )}
                {settings.whatsapp_number && (
                  <a
                    href={`https://wa.me/${settings.whatsapp_number.replace(/\D/g, "")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#c99a2e]/40 px-3 py-1.5 text-xs font-medium text-[#e7c976] hover:bg-[#c99a2e] hover:text-[#063723] transition-colors"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>
                )}
                {!settings.facebook_url &&
                  !settings.instagram_url &&
                  !settings.youtube_url &&
                  !settings.whatsapp_number && (
                    <p className="text-xs text-emerald-200/70">
                      Social media links can be configured in Super Admin &rarr; Website Settings.
                    </p>
                  )}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-emerald-800/70 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-emerald-200/75">
          <p>
            &copy; {year} {settings.school_name}. All rights reserved.
          </p>
          <p className="font-arabic text-sm text-[#e7c976]">{SCHOOL_INFO.arabicFounder}</p>
        </div>
      </div>
    </footer>
  );
}
