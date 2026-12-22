import Link from "next/link";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import {
  getPublicAnnouncementUrl,
  loadPublicSiteData,
} from "@/lib/public-data";
import { formatDate } from "@/lib/utils";
import { CalendarDays, Clock, FileDown, MapPin, Megaphone } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function AnnouncementsPage({
  searchParams,
}: {
  searchParams: Promise<{ branch?: string }>;
}) {
  const params = await searchParams;
  const activeFilter =
    params.branch === "sani-mai-nagge" || params.branch === "goran-dutse"
      ? params.branch
      : "all";

  const { settings, branches, announcements, screeningDates } =
    await loadPublicSiteData({ announcementLimit: 40, screeningLimit: 20 });

  const filteredAnnouncements =
    activeFilter === "all"
      ? announcements
      : announcements.filter(
          (a) => !a.branch || a.branch.slug === activeFilter
        );

  const filteredScreening =
    activeFilter === "all"
      ? screeningDates
      : screeningDates.filter(
          (s) => !s.branch || s.branch.slug === activeFilter
        );

  return (
    <div className="min-h-screen flex flex-col bg-[#f8faf8]">
      <SiteHeader />

      <main className="flex-1 py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="text-center mb-10">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eaf5ef] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#0b4f32]">
              <Megaphone className="h-4 w-4" />
              Official Bulletin
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#063723] mt-3">
              Announcements &amp; Screening Dates
            </h1>
            <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-2xl mx-auto">
              Stay updated with official notices, circulars, and examination schedules
              for Sani Mai Nagge and Goran Dutse branches.
            </p>

            <div className="mt-6 inline-flex flex-wrap justify-center gap-2">
              {[
                { key: "all", label: "All Branches" },
                { key: "sani-mai-nagge", label: "Sani Mai Nagge" },
                { key: "goran-dutse", label: "Goran Dutse" },
              ].map((tab) => (
                <Link
                  key={tab.key}
                  href={
                    tab.key === "all"
                      ? "/announcements"
                      : `/announcements?branch=${tab.key}`
                  }
                  className={`rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                    activeFilter === tab.key
                      ? "bg-[#0b4f32] text-white"
                      : "bg-white border border-emerald-900/15 text-[#063723] hover:bg-emerald-50"
                  }`}
                >
                  {tab.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <section className="lg:col-span-8 space-y-5">
              <h2 className="font-display text-2xl font-bold text-[#063723]">
                Published Announcements
              </h2>
              {filteredAnnouncements.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-emerald-900/20 bg-white p-10 text-center">
                  <Megaphone className="h-10 w-10 text-slate-300 mx-auto mb-3" />
                  <p className="font-semibold text-[#063723]">
                    No announcements published for this selection.
                  </p>
                </div>
              ) : (
                filteredAnnouncements.map((item) => {
                  const imageUrl = getPublicAnnouncementUrl(item.image_path);
                  const docUrl = getPublicAnnouncementUrl(item.document_path);
                  return (
                    <article
                      key={item.id}
                      className="rounded-3xl border border-emerald-900/10 bg-white overflow-hidden shadow-sm"
                    >
                      {imageUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={imageUrl}
                          alt={item.title}
                          className="w-full h-56 object-cover bg-emerald-50"
                        />
                      )}
                      <div className="p-6">
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <span className="rounded-full bg-[#eaf5ef] px-3 py-0.5 text-xs font-bold text-[#0b4f32]">
                            {item.branch?.short_name ?? "Both Branches"}
                          </span>
                          <span className="text-xs text-slate-500">
                            Published {formatDate(item.publish_date)}
                          </span>
                          {item.expiry_date && (
                            <span className="text-xs text-amber-700">
                              Valid until {formatDate(item.expiry_date)}
                            </span>
                          )}
                        </div>
                        <h3 className="font-display text-xl font-bold text-[#063723]">
                          {item.title}
                        </h3>
                        <p className="mt-2.5 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                          {item.content}
                        </p>
                        {docUrl && (
                          <a
                            href={docUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#c99a2e] bg-[#fbf6e6] px-4 py-2 text-xs font-bold text-[#6b4f10] hover:bg-[#f4e6ba]"
                          >
                            <FileDown className="h-4 w-4" />
                            Download Attached Document (PDF)
                          </a>
                        )}
                      </div>
                    </article>
                  );
                })
              )}
            </section>

            <aside className="lg:col-span-4 space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#063723]">
                Screening Dates
              </h2>
              {filteredScreening.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#c99a2e]/40 bg-[#fbf6e6]/40 p-8 text-center text-sm text-slate-600">
                  No upcoming screening dates published yet.
                </div>
              ) : (
                filteredScreening.map((sd) => (
                  <div
                    key={sd.id}
                    className="rounded-2xl border border-[#c99a2e]/35 bg-white p-5 shadow-sm"
                  >
                    <span className="inline-flex rounded-full bg-[#063723] px-2.5 py-0.5 text-[11px] font-bold text-[#e7c976]">
                      {sd.branch?.short_name ?? "Both Branches"}
                    </span>
                    <h3 className="font-bold text-[#063723] mt-2">{sd.title}</h3>
                    <div className="mt-2.5 space-y-1.5 text-xs text-slate-700">
                      <p className="flex items-center gap-2">
                        <CalendarDays className="h-4 w-4 text-[#c99a2e]" />
                        {formatDate(sd.screening_date)}
                      </p>
                      <p className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-[#c99a2e]" />
                        {sd.screening_time}
                      </p>
                      <p className="flex items-start gap-2">
                        <MapPin className="h-4 w-4 text-[#c99a2e] mt-0.5" />
                        <span>{sd.venue}</span>
                      </p>
                    </div>
                    {sd.instructions && (
                      <p className="mt-3 text-xs text-slate-600 bg-[#f8faf8] p-2.5 rounded-lg">
                        {sd.instructions}
                      </p>
                    )}
                  </div>
                ))
              )}
            </aside>
          </div>
        </div>
      </main>

      <SiteFooter settings={settings} branches={branches} />
    </div>
  );
}
