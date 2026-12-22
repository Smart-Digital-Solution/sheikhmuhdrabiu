import Link from "next/link";
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileSearch,
  GraduationCap,
  HeartHandshake,
  Mail,
  MapPin,
  Megaphone,
  Phone,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import {
  getPublicAnnouncementUrl,
  loadPublicSiteData,
} from "@/lib/public-data";
import { SCHOOL_INFO } from "@/lib/constants";
import { formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { isConfigured, settings, branches, announcements, screeningDates } =
    await loadPublicSiteData({ announcementLimit: 4, screeningLimit: 4 });

  return (
    <div className="min-h-screen flex flex-col bg-[#f8faf8]">
      <SiteHeader />

      {!isConfigured && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-center text-xs sm:text-sm text-amber-900">
          <strong>Configuration Notice:</strong> Connect your Supabase project in{" "}
          <code className="rounded bg-amber-100 px-1.5 py-0.5">.env.local</code>{" "}
          and run the SQL migrations in{" "}
          <code className="rounded bg-amber-100 px-1.5 py-0.5">
            supabase/migrations/
          </code>{" "}
          to enable live applications, announcements, and admin login.
        </div>
      )}

      {/* HERO SECTION */}
      <section className="islamic-pattern relative overflow-hidden text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-24 lg:py-28">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#c99a2e]/50 bg-[#0b4f32]/80 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#e7c976]">
                <Sparkles className="h-3.5 w-3.5" />
                One Unified Portal &bull; Two Official Branches
              </div>

              <p className="font-arabic text-2xl sm:text-3xl text-[#e7c976] leading-relaxed">
                {settings.arabic_name}
              </p>

              <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.4rem] font-bold leading-tight text-white">
                {settings.school_name}
              </h1>

              <p className="text-base sm:text-lg text-emerald-50/90 leading-relaxed max-w-2xl">
                {settings.welcome_message}
              </p>

              <div className="flex flex-wrap gap-3.5 pt-2">
                <Link
                  href="#branches"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#c99a2e] px-6 py-3.5 text-sm sm:text-base font-bold text-[#063723] shadow-lg shadow-black/20 hover:bg-[#d8ab3f] transition-colors"
                >
                  Apply for Admission
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/status"
                  className="inline-flex items-center gap-2 rounded-xl border border-[#e7c976]/50 bg-white/10 px-6 py-3.5 text-sm sm:text-base font-semibold text-white backdrop-blur-sm hover:bg-white/20 transition-colors"
                >
                  <FileSearch className="h-4 w-4 text-[#e7c976]" />
                  Check Admission Status
                </Link>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/15 max-w-lg">
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-[#e7c976]">
                    2
                  </p>
                  <p className="text-xs text-emerald-100/80">Official Branches</p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-[#e7c976]">
                    1 Yr
                  </p>
                  <p className="text-xs text-emerald-100/80">Complete Tahfiz</p>
                </div>
                <div>
                  <p className="font-display text-2xl sm:text-3xl font-bold text-[#e7c976]">
                    24/7
                  </p>
                  <p className="text-xs text-emerald-100/80">Online Admission</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl border border-[#c99a2e]/40 bg-white/10 p-6 sm:p-8 backdrop-blur-md shadow-2xl">
                <div className="flex flex-col items-center text-center">
                  <div className="h-36 w-36 sm:h-44 sm:w-44 rounded-full overflow-hidden ring-4 ring-[#c99a2e] shadow-xl bg-white mb-5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={SCHOOL_INFO.logoPath}
                      alt="Official School Emblem"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <p className="font-arabic text-2xl text-[#e7c976]">
                    &ldquo;{SCHOOL_INFO.arabicTagline}&rdquo;
                  </p>
                  <p className="text-xs uppercase tracking-[0.18em] text-emerald-100/80 mt-2">
                    Official Institution Emblem
                  </p>

                  <div className="gold-divider w-full my-5" />

                  <div className="flex items-center gap-4 text-left w-full rounded-2xl bg-[#063723]/75 border border-[#c99a2e]/30 p-3.5">
                    <div className="h-16 w-16 shrink-0 rounded-xl overflow-hidden ring-2 ring-[#c99a2e]/80 bg-white">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={SCHOOL_INFO.founderImagePath}
                        alt={SCHOOL_INFO.founderName}
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#e7c976]">
                        Founder &amp; Visionary
                      </p>
                      <p className="text-sm font-bold text-white leading-snug">
                        {settings.founder_name}
                      </p>
                      <p className="font-arabic text-sm text-emerald-100/90 mt-0.5">
                        رحمه الله رحمة واسعة
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BRANCH SELECTION SECTION */}
      <section id="branches" className="py-16 sm:py-24 bg-white border-b border-emerald-900/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eaf5ef] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#0b4f32]">
              <Building2 className="h-3.5 w-3.5" />
              Select Your Campus
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#063723] mt-3">
              Our Two Official School Branches
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-3 leading-relaxed">
              Both branches operate under the same official leadership, curriculum, and
              shared database. Select your preferred branch below to begin your online
              admission application.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {branches.map((branch) => (
              <div
                key={branch.slug}
                className="group relative rounded-3xl border border-emerald-900/12 bg-gradient-to-b from-white to-[#f6faf7] p-8 shadow-sm hover:shadow-xl hover:border-[#c99a2e]/60 transition-all duration-300 flex flex-col"
              >
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div>
                    <span
                      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
                        branch.is_main
                          ? "bg-[#0b4f32] text-[#e7c976]"
                          : "bg-[#fbf6e6] text-[#7a5a12] border border-[#c99a2e]/40"
                      }`}
                    >
                      {branch.is_main ? "Branch 1 • Main Branch" : "Branch 2 • Second Branch"}
                    </span>
                    <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#063723] mt-3">
                      {branch.name}
                    </h3>
                  </div>
                  <div className="h-12 w-12 shrink-0 rounded-2xl bg-[#eaf5ef] text-[#0b4f32] flex items-center justify-center font-bold text-sm border border-emerald-900/10">
                    {branch.code}
                  </div>
                </div>

                <p className="text-sm sm:text-base text-slate-600 leading-relaxed mb-6 flex-1">
                  {branch.description}
                </p>

                <div className="space-y-2.5 text-sm text-slate-700 mb-7 bg-white rounded-2xl p-4 border border-emerald-900/10">
                  <p className="flex items-start gap-2.5">
                    <MapPin className="h-4 w-4 text-[#c99a2e] mt-0.5 shrink-0" />
                    <span>{branch.address}</span>
                  </p>
                  {branch.phone && (
                    <p className="flex items-center gap-2.5">
                      <Phone className="h-4 w-4 text-[#c99a2e] shrink-0" />
                      <span>{branch.phone}</span>
                    </p>
                  )}
                  {branch.email && (
                    <p className="flex items-center gap-2.5">
                      <Mail className="h-4 w-4 text-[#c99a2e] shrink-0" />
                      <span>{branch.email}</span>
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                      branch.admissions_open && settings.admissions_open
                        ? "text-emerald-700"
                        : "text-rose-700"
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        branch.admissions_open && settings.admissions_open
                          ? "bg-emerald-500"
                          : "bg-rose-500"
                      }`}
                    />
                    {branch.admissions_open && settings.admissions_open
                      ? "Admissions Currently Open"
                      : "Admissions Currently Closed"}
                  </span>

                  <Link
                    href={`/apply?branch=${branch.slug}`}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0b4f32] px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#063723] group-hover:bg-[#063723] transition-colors"
                  >
                    Apply for Admission
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT & MISSION SECTION */}
      <section id="about" className="py-16 sm:py-24 bg-[#f8faf8]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5">
              <div className="relative rounded-3xl overflow-hidden shadow-xl border-4 border-white ring-1 ring-[#c99a2e]/40 bg-[#063723]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={SCHOOL_INFO.founderImagePath}
                  alt={SCHOOL_INFO.founderName}
                  className="w-full h-[380px] object-cover object-top"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#063723] via-[#063723]/85 to-transparent p-6 text-white">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#e7c976]">
                    Legacy of Sacred Scholarship
                  </p>
                  <p className="font-display text-xl font-bold mt-1">
                    {settings.founder_name}
                  </p>
                  <p className="font-arabic text-base text-emerald-100 mt-1">
                    {SCHOOL_INFO.arabicFounder}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-6">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fbf6e6] border border-[#c99a2e]/30 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#7a5a12]">
                <BookOpen className="h-3.5 w-3.5" />
                About Our Institution
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#063723]">
                Nurturing Huffaz of the Glorious Qur&apos;an with Excellence
              </h2>
              <p className="text-slate-600 leading-relaxed">
                Founded upon the blessed legacy of the Late Sheikh Dr. Khalifa Ishaq Rabiu
                (Rahimahullah), <strong>{settings.school_name}</strong> is a premier Islamic
                educational institution dedicated to guiding students to complete the
                memorization of the entire Glorious Qur&apos;an in one structured, intensive
                year.
              </p>
              <p className="text-slate-600 leading-relaxed">
                Through our two official campuses —{" "}
                <strong>Sani Mai Nagge (Main Branch)</strong> and{" "}
                <strong>Goran Dutse (Second Branch)</strong> — we uphold a unified standard
                of Tajweed precision, daily revision circles, spiritual refinement, and
                compassionate mentorship.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {[
                  {
                    icon: Target,
                    title: "Our Mission",
                    text: "To produce disciplined, well-grounded Huffaz who recite accurately, uphold Prophetic manners, and serve their communities.",
                  },
                  {
                    icon: GraduationCap,
                    title: "Structured One-Year Tahfiz",
                    text: "Daily new memorization (Sabaq), recent review (Sabqi), and cumulative revision (Manzil) closely supervised by certified teachers.",
                  },
                  {
                    icon: HeartHandshake,
                    title: "Moral & Spiritual Tarbiyah",
                    text: "Cultivating sincerity, humility, respect for parents and scholars, and exemplary Islamic character in every learner.",
                  },
                  {
                    icon: Award,
                    title: "Transparent Administration",
                    text: "Modern online admissions, verified screening schedules, and secure centralized student records across both branches.",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl bg-white p-5 border border-emerald-900/10 shadow-sm"
                  >
                    <div className="h-10 w-10 rounded-xl bg-[#eaf5ef] text-[#0b4f32] flex items-center justify-center mb-3">
                      <item.icon className="h-5 w-5" />
                    </div>
                    <h3 className="font-bold text-[#063723] text-sm">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-slate-600 mt-1.5 leading-relaxed">
                      {item.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ANNOUNCEMENTS & SCREENING DATES */}
      <section id="screening" className="py-16 sm:py-24 bg-white border-t border-emerald-900/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* Latest Announcements */}
            <div className="lg:col-span-7">
              <div className="flex items-end justify-between gap-4 mb-6">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eaf5ef] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0b4f32]">
                    <Megaphone className="h-3.5 w-3.5" />
                    News &amp; Notices
                  </span>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#063723] mt-2">
                    Latest Announcements
                  </h2>
                </div>
                <Link
                  href="/announcements"
                  className="text-sm font-semibold text-[#0b4f32] hover:text-[#9e7419] inline-flex items-center gap-1 shrink-0"
                >
                  View all <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              {announcements.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-emerald-900/20 bg-[#f8faf8] p-8 text-center">
                  <Megaphone className="h-10 w-10 text-emerald-800/35 mx-auto mb-3" />
                  <p className="font-semibold text-[#063723]">
                    No published announcements yet
                  </p>
                  <p className="text-sm text-slate-500 mt-1">
                    Official updates from Sani Mai Nagge and Goran Dutse will appear here
                    once published by the school administration.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {announcements.map((item) => {
                    const imageUrl = getPublicAnnouncementUrl(item.image_path);
                    return (
                      <article
                        key={item.id}
                        className="rounded-2xl border border-emerald-900/10 bg-[#fbfcfa] p-5 hover:border-[#c99a2e]/50 transition-colors flex flex-col sm:flex-row gap-4"
                      >
                        {imageUrl && (
                          <div className="sm:w-32 h-28 shrink-0 overflow-hidden rounded-xl bg-emerald-50">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={imageUrl}
                              alt={item.title}
                              className="h-full w-full object-cover"
                            />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1.5">
                            <span className="inline-flex rounded-full bg-[#eaf5ef] px-2.5 py-0.5 text-[11px] font-bold text-[#0b4f32]">
                              {item.branch?.short_name ?? "Both Branches"}
                            </span>
                            <span className="text-xs text-slate-500">
                              {formatDate(item.publish_date)}
                            </span>
                          </div>
                          <h3 className="font-bold text-[#063723] text-base leading-snug">
                            {item.title}
                          </h3>
                          <p className="text-sm text-slate-600 mt-1.5 line-clamp-2">
                            {item.content}
                          </p>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Screening Dates */}
            <div className="lg:col-span-5">
              <div className="mb-6">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fbf6e6] border border-[#c99a2e]/30 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#7a5a12]">
                  <CalendarDays className="h-3.5 w-3.5" />
                  Examinations
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#063723] mt-2">
                  Screening Dates
                </h2>
              </div>

              {screeningDates.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#c99a2e]/40 bg-[#fbf6e6]/50 p-8 text-center">
                  <CalendarDays className="h-10 w-10 text-[#c99a2e]/70 mx-auto mb-3" />
                  <p className="font-semibold text-[#063723]">
                    Screening schedule coming soon
                  </p>
                  <p className="text-sm text-slate-600 mt-1">
                    Upcoming examination dates, times, and venues for each branch will be
                    displayed here once published.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {screeningDates.map((sd) => (
                    <div
                      key={sd.id}
                      className="rounded-2xl border border-[#c99a2e]/35 bg-[#fbf6e6]/55 p-5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <span className="inline-flex rounded-full bg-[#063723] px-2.5 py-0.5 text-[11px] font-bold text-[#e7c976]">
                          {sd.branch?.short_name ?? "Both Branches"}
                        </span>
                        <span className="text-xs font-bold text-[#7a5a12]">
                          {formatDate(sd.screening_date)}
                        </span>
                      </div>
                      <h3 className="font-bold text-[#063723] text-base mt-2.5">
                        {sd.title}
                      </h3>
                      <div className="mt-2.5 space-y-1 text-xs sm:text-sm text-slate-700">
                        <p className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-[#c99a2e] shrink-0" />
                          <span>{sd.screening_time}</span>
                        </p>
                        <p className="flex items-start gap-2">
                          <MapPin className="h-4 w-4 text-[#c99a2e] shrink-0 mt-0.5" />
                          <span>{sd.venue}</span>
                        </p>
                      </div>
                      {sd.instructions && (
                        <p className="mt-2.5 text-xs text-slate-600 bg-white/80 rounded-lg p-2.5 border border-[#c99a2e]/20">
                          {sd.instructions}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* STATUS CHECK CTA */}
      <section className="py-14 bg-[#0b4f32] text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-[#c99a2e]/40 bg-[#063723]/70 p-8 sm:p-12 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#e7c976]">
                <CheckCircle2 className="h-4 w-4" />
                Already Applied?
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold">
                Check Your Admission Application Status Online
              </h2>
              <p className="text-sm sm:text-base text-emerald-100/85">
                Enter your unique application number (for example,{" "}
                <span className="font-mono text-[#e7c976]">MSMR-SMN-2026-0001</span>) to
                view your decision and upcoming screening details securely.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <Link
                href="/status"
                className="inline-flex items-center gap-2 rounded-xl bg-[#c99a2e] px-6 py-3.5 text-sm font-bold text-[#063723] hover:bg-[#d8ab3f] transition-colors"
              >
                <FileSearch className="h-4 w-4" />
                Check Status Now
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-5 py-3.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
              >
                <ShieldCheck className="h-4 w-4 text-[#e7c976]" />
                Admin Portal
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT SECTION */}
      <section id="contact" className="py-16 sm:py-20 bg-[#f8faf8]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-xl mx-auto mb-10">
            <h2 className="font-display text-3xl font-bold text-[#063723]">
              Contact Information
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Reach out to our main office or either of our two official branches for
              admission enquiries.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {branches.map((branch) => (
              <div
                key={branch.slug}
                className="rounded-2xl bg-white border border-emerald-900/10 p-6 shadow-sm"
              >
                <p className="text-xs font-bold uppercase tracking-wider text-[#9e7419]">
                  {branch.is_main ? "Main Branch" : "Second Branch"}
                </p>
                <h3 className="font-bold text-[#063723] text-lg mt-1">
                  {branch.short_name}
                </h3>
                <div className="space-y-2 mt-4 text-sm text-slate-600">
                  <p className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-[#0b4f32] mt-0.5 shrink-0" />
                    <span>{branch.address}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-[#0b4f32] shrink-0" />
                    <span>{branch.phone || settings.contact_phone}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-[#0b4f32] shrink-0" />
                    <span>{branch.email || settings.contact_email}</span>
                  </p>
                </div>
              </div>
            ))}

            <div className="rounded-2xl bg-[#eaf5ef] border border-[#0b4f32]/20 p-6 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-wider text-[#0b4f32]">
                Central Inquiries
              </p>
              <h3 className="font-bold text-[#063723] text-lg mt-1">
                Admission Helpdesk
              </h3>
              <div className="space-y-2 mt-4 text-sm text-slate-700">
                <p className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-[#0b4f32] shrink-0" />
                  <span>{settings.contact_phone}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-[#0b4f32] shrink-0" />
                  <span>{settings.contact_email}</span>
                </p>
                <p className="text-xs text-slate-600 pt-2">
                  Office Hours: Saturday – Thursday, 8:00 AM – 4:00 PM
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter settings={settings} branches={branches} />
    </div>
  );
}
