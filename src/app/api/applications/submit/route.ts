import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { admissionApplicationSchema } from "@/lib/validators";
import {
  ALLOWED_CERTIFICATE_TYPES,
  ALLOWED_PASSPORT_TYPES,
  MAX_CERTIFICATE_SIZE,
  MAX_PASSPORT_SIZE,
  isServiceRoleConfigured,
} from "@/lib/constants";
import { sanitizeFilename, verifyMagicBytes } from "@/lib/utils";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isServiceRoleConfigured()) {
    return NextResponse.json(
      {
        error:
          "Server database is not yet configured. Please add NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY to .env.local.",
      },
      { status: 503 }
    );
  }

  try {
    const formData = await request.formData();

    const parsed = admissionApplicationSchema.safeParse({
      branch_slug: formData.get("branch_slug"),
      full_name: formData.get("full_name"),
      date_of_birth: formData.get("date_of_birth"),
      previous_school_name: formData.get("previous_school_name"),
      student_phone: formData.get("student_phone"),
      guardian_phone: formData.get("guardian_phone"),
      idempotency_key: formData.get("idempotency_key") || undefined,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid form input." },
        { status: 400 }
      );
    }

    const passport = formData.get("passport");
    const certificate = formData.get("certificate");

    if (!(passport instanceof File) || passport.size === 0) {
      return NextResponse.json(
        { error: "Student passport photograph is required." },
        { status: 400 }
      );
    }
    if (!(certificate instanceof File) || certificate.size === 0) {
      return NextResponse.json(
        { error: "Previous school Qur'an graduation certificate is required." },
        { status: 400 }
      );
    }

    if (!ALLOWED_PASSPORT_TYPES.includes(passport.type)) {
      return NextResponse.json(
        { error: "Passport photograph must be JPG, JPEG, or PNG." },
        { status: 400 }
      );
    }
    if (passport.size > MAX_PASSPORT_SIZE) {
      return NextResponse.json(
        { error: "Passport photograph must not exceed 5 MB." },
        { status: 400 }
      );
    }

    if (!ALLOWED_CERTIFICATE_TYPES.includes(certificate.type)) {
      return NextResponse.json(
        { error: "Certificate must be JPG, JPEG, PNG, or PDF." },
        { status: 400 }
      );
    }
    if (certificate.size > MAX_CERTIFICATE_SIZE) {
      return NextResponse.json(
        { error: "Certificate file must not exceed 10 MB." },
        { status: 400 }
      );
    }

    const passportBuf = Buffer.from(await passport.arrayBuffer());
    const certBuf = Buffer.from(await certificate.arrayBuffer());

    if (!verifyMagicBytes(passportBuf, passport.type)) {
      return NextResponse.json(
        { error: "Uploaded passport file content does not match its declared image type." },
        { status: 400 }
      );
    }
    if (!verifyMagicBytes(certBuf, certificate.type)) {
      return NextResponse.json(
        { error: "Uploaded certificate file content does not match its declared type." },
        { status: 400 }
      );
    }

    const supabase = createAdminSupabaseClient();

    // Check global admissions flag
    const { data: settings } = await supabase
      .from("website_settings")
      .select("admissions_open")
      .eq("id", 1)
      .maybeSingle();

    if (settings && settings.admissions_open === false) {
      return NextResponse.json(
        { error: "Online admissions are currently closed." },
        { status: 403 }
      );
    }

    // Lookup target branch
    const { data: branch, error: branchError } = await supabase
      .from("branches")
      .select("id, code, slug, name, admissions_open")
      .eq("slug", parsed.data.branch_slug)
      .single();

    if (branchError || !branch) {
      return NextResponse.json({ error: "Selected branch not found." }, { status: 404 });
    }
    if (!branch.admissions_open) {
      return NextResponse.json(
        { error: `Admissions for ${branch.name} are currently closed.` },
        { status: 403 }
      );
    }

    // Idempotency protection against accidental double-clicks
    if (parsed.data.idempotency_key) {
      const { data: existingIdem } = await supabase
        .from("admission_applications")
        .select("application_number, full_name, submitted_at")
        .eq("idempotency_key", parsed.data.idempotency_key)
        .maybeSingle();

      if (existingIdem) {
        return NextResponse.json({
          receipt: {
            application_number: existingIdem.application_number,
            full_name: existingIdem.full_name,
            branch_name: branch.name,
            branch_code: branch.code,
            submitted_at: existingIdem.submitted_at,
          },
        });
      }
    }

    // Generate unique application number atomically via PostgreSQL function
    const { data: appNumber, error: seqError } = await supabase.rpc(
      "generate_application_number",
      { p_branch_code: branch.code }
    );

    if (seqError || !appNumber) {
      console.error("[ApplicationSubmit] Sequence generation failed:", seqError);
      return NextResponse.json(
        { error: "Could not generate an application number. Please try again." },
        { status: 500 }
      );
    }

    const token = crypto.randomUUID();
    const passportPath = `${branch.slug}/${token}-passport-${sanitizeFilename(passport.name)}`;
    const certPath = `${branch.slug}/${token}-certificate-${sanitizeFilename(certificate.name)}`;

    const { error: pUploadErr } = await supabase.storage
      .from("student-passports")
      .upload(passportPath, passportBuf, {
        contentType: passport.type,
        upsert: false,
      });

    if (pUploadErr) {
      console.error("[ApplicationSubmit] Passport upload failed:", pUploadErr);
      return NextResponse.json(
        { error: "Failed to upload passport photograph. Please try again." },
        { status: 500 }
      );
    }

    const { error: cUploadErr } = await supabase.storage
      .from("student-certificates")
      .upload(certPath, certBuf, {
        contentType: certificate.type,
        upsert: false,
      });

    if (cUploadErr) {
      await supabase.storage.from("student-passports").remove([passportPath]);
      console.error("[ApplicationSubmit] Certificate upload failed:", cUploadErr);
      return NextResponse.json(
        { error: "Failed to upload graduation certificate. Please try again." },
        { status: 500 }
      );
    }

    const { data: inserted, error: insertError } = await supabase
      .from("admission_applications")
      .insert({
        application_number: appNumber as string,
        full_name: parsed.data.full_name,
        date_of_birth: parsed.data.date_of_birth,
        previous_school_name: parsed.data.previous_school_name,
        student_phone: parsed.data.student_phone,
        guardian_phone: parsed.data.guardian_phone,
        passport_path: passportPath,
        certificate_path: certPath,
        branch_id: branch.id,
        status: "pending",
        idempotency_key: parsed.data.idempotency_key ?? null,
      })
      .select("application_number, full_name, submitted_at")
      .single();

    if (insertError || !inserted) {
      await supabase.storage.from("student-passports").remove([passportPath]);
      await supabase.storage.from("student-certificates").remove([certPath]);
      console.error("[ApplicationSubmit] DB insert failed:", insertError);
      return NextResponse.json(
        { error: "Could not save your application. Please try again." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message: "Your admission application has been submitted successfully.",
        receipt: {
          application_number: inserted.application_number,
          full_name: inserted.full_name,
          branch_name: branch.name,
          branch_code: branch.code,
          submitted_at: inserted.submitted_at,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[ApplicationSubmit] Unexpected error:", err);
    return NextResponse.json(
      { error: "An unexpected error occurred while submitting your application." },
      { status: 500 }
    );
  }
}
