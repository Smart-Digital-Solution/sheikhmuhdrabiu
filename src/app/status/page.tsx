import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { StatusChecker } from "@/components/public/StatusChecker";
import { loadPublicSiteData } from "@/lib/public-data";
import { FileSearch } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function StatusPage({
  searchParams,
}: {
  searchParams: Promise<{ app?: string }>;
}) {
  const params = await searchParams;
  const { settings, branches } = await loadPublicSiteData();

  return (
    <div className="min-h-screen flex flex-col bg-[#f8faf8]">
      <SiteHeader />

      <main className="flex-1 py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center mb-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eaf5ef] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#0b4f32]">
            <FileSearch className="h-4 w-4" />
            Application Verification
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#063723] mt-3">
            Check Admission Status
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-2">
            Enter your unique application number to check whether your application is
            Pending, Accepted, or Declined and view published screening information.
          </p>
        </div>

        <StatusChecker initialApp={params.app} />
      </main>

      <SiteFooter settings={settings} branches={branches} />
    </div>
  );
}
