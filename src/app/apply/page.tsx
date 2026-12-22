import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { AdmissionForm } from "@/components/public/AdmissionForm";
import { loadPublicSiteData } from "@/lib/public-data";
import { GraduationCap } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function ApplyPage({
  searchParams,
}: {
  searchParams: Promise<{ branch?: string }>;
}) {
  const params = await searchParams;
  const { settings, branches, isConfigured } = await loadPublicSiteData();

  return (
    <div className="min-h-screen flex flex-col bg-[#f8faf8]">
      <SiteHeader />

      <main className="flex-1 py-12 sm:py-16 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl text-center mb-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#eaf5ef] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#0b4f32]">
            <GraduationCap className="h-4 w-4" />
            Online Student Admission
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#063723] mt-3">
            Admission Application Form
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-2xl mx-auto">
            Select your preferred campus and carefully complete all required fields to
            receive your unique application number.
          </p>
        </div>

        {!isConfigured && (
          <div className="max-w-3xl mx-auto mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            <strong>Notice:</strong> Supabase credentials are not yet configured in{" "}
            <code className="bg-amber-100 px-1 rounded">.env.local</code>. Submitting
            the form will return a configuration notice until Supabase is connected.
          </div>
        )}

        <AdmissionForm
          branches={branches}
          initialBranchSlug={params.branch}
          admissionsOpen={settings.admissions_open}
        />
      </main>

      <SiteFooter settings={settings} branches={branches} />
    </div>
  );
}
