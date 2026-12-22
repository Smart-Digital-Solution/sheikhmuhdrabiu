import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { canAdminAccessBranch, getCurrentAdmin } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { studentCreateSchema } from "@/lib/validators";
import {
  ALLOWED_CERTIFICATE_TYPES,
  ALLOWED_PASSPORT_TYPES,
  MAX_CERTIFICATE_SIZE,
  MAX_PASSPORT_SIZE,
} from "@/lib/constants";
import { sanitizeFilename, verifyMagicBytes } from "@/lib/utils";
import { extractRequestIp, recordActivityLog } from "@/lib/audit";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin || admin.must_change_password) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const search = url.searchParams.get("q")?.trim() ?? "";
  const status = url.searchParams.get("status")?.trim() ?? "";
  const branchParam = url.searchParams.get("branch_id")?.trim() ?? "";
  const sort = url.searchParams.get("sort") ?? "created_desc";

  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from("students")
    .select("*, branch:branches(id, code, slug, name, short_name)");

  // Enforce strict branch scoping
  if (admin.role !== "super_admin") {
    query = query.eq("branch_id", admin.branch_id);
  } else if (branchParam) {
    query = query.eq("branch_id", branchParam);
  }

  if (status && ["pending", "accepted", "declined"].includes(status)) {
    query = query.eq("admission_status", status);
  }

  if (search) {
    query = query.or(
      `full_name.ilike.%${search}%,student_id.ilike.%${search}%,application_number.ilike.%${search}%`
    );
  }

  switch (sort) {
    case "name_asc":
      query = query.order("full_name", { ascending: true });
      break;
    case "name_desc":
      query = query.order("full_name", { ascending: false });
      break;
    case "created_asc":
      query = query.order("created_at", { ascending: true });
      break;
    default:
      query = query.order("created_at", { ascending: false });
      break;
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const normalized = (data ?? []).map((row) => ({
    ...row,
    branch: Array.isArray(row.branch) ? row.branch[0] ?? null : row.branch ?? null,
  }));

  return NextResponse.json({ students: normalized });
}

export async function POST(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin || admin.must_change_password) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const contentType = request.headers.get("content-type") ?? "";
    let payload: Record<string, unknown>;
    let passportFile: File | null = null;
    let certificateFile: File | null = null;

    if (contentType.includes("multipart/form-data")) {
      const fd = await request.formData();
      payload = {
        full_name: fd.get("full_name"),
        date_of_birth: fd.get("date_of_birth"),
        previous_school_name: fd.get("previous_school_name"),
        student_phone: fd.get("student_phone"),
        guardian_phone: fd.get("guardian_phone"),
        branch_id: fd.get("branch_id") || admin.branch_id,
        admission_status: fd.get("admission_status") || "accepted",
        notes: fd.get("notes") || null,
      };
      const p = fd.get("passport");
      const c = fd.get("certificate");
      if (p instanceof File && p.size > 0) passportFile = p;
      if (c instanceof File && c.size > 0) certificateFile = c;
    } else {
      const json = await request.json();
      payload = {
        ...json,
        branch_id: json.branch_id || admin.branch_id,
      };
    }

    const parsed = studentCreateSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid student data." },
        { status: 400 }
      );
    }

    if (!canAdminAccessBranch(admin, parsed.data.branch_id)) {
      return NextResponse.json(
        { error: "Forbidden: You can only add students to your assigned branch." },
        { status: 403 }
      );
    }

    const adminClient = createAdminSupabaseClient();
    const { data: branch } = await adminClient
      .from("branches")
      .select("id, code, slug, name")
      .eq("id", parsed.data.branch_id)
      .single();

    if (!branch) {
      return NextResponse.json({ error: "Branch not found." }, { status: 404 });
    }

    let passportPath: string | null = null;
    let certPath: string | null = null;
    const token = crypto.randomUUID();

    if (passportFile) {
      if (
        !ALLOWED_PASSPORT_TYPES.includes(passportFile.type) ||
        passportFile.size > MAX_PASSPORT_SIZE
      ) {
        return NextResponse.json(
          { error: "Passport must be JPG/JPEG/PNG under 5 MB." },
          { status: 400 }
        );
      }
      const buf = Buffer.from(await passportFile.arrayBuffer());
      if (!verifyMagicBytes(buf, passportFile.type)) {
        return NextResponse.json(
          { error: "Invalid passport image content." },
          { status: 400 }
        );
      }
      passportPath = `${branch.slug}/${token}-passport-${sanitizeFilename(passportFile.name)}`;
      const { error: uErr } = await adminClient.storage
        .from("student-passports")
        .upload(passportPath, buf, { contentType: passportFile.type });
      if (uErr) {
        return NextResponse.json({ error: "Passport upload failed." }, { status: 500 });
      }
    }

    if (certificateFile) {
      if (
        !ALLOWED_CERTIFICATE_TYPES.includes(certificateFile.type) ||
        certificateFile.size > MAX_CERTIFICATE_SIZE
      ) {
        return NextResponse.json(
          { error: "Certificate must be JPG/JPEG/PNG/PDF under 10 MB." },
          { status: 400 }
        );
      }
      const buf = Buffer.from(await certificateFile.arrayBuffer());
      if (!verifyMagicBytes(buf, certificateFile.type)) {
        return NextResponse.json(
          { error: "Invalid certificate file content." },
          { status: 400 }
        );
      }
      certPath = `${branch.slug}/${token}-certificate-${sanitizeFilename(certificateFile.name)}`;
      const { error: cErr } = await adminClient.storage
        .from("student-certificates")
        .upload(certPath, buf, { contentType: certificateFile.type });
      if (cErr) {
        return NextResponse.json(
          { error: "Certificate upload failed." },
          { status: 500 }
        );
      }
    }

    const { data: studentCode, error: seqErr } = await adminClient.rpc(
      "generate_student_id",
      { p_branch_code: branch.code }
    );
    if (seqErr || !studentCode) {
      return NextResponse.json(
        { error: "Failed to generate Student ID." },
        { status: 500 }
      );
    }

    const { data: student, error: insertErr } = await adminClient
      .from("students")
      .insert({
        student_id: studentCode as string,
        full_name: parsed.data.full_name,
        date_of_birth: parsed.data.date_of_birth,
        previous_school_name: parsed.data.previous_school_name,
        student_phone: parsed.data.student_phone,
        guardian_phone: parsed.data.guardian_phone,
        passport_path: passportPath,
        certificate_path: certPath,
        branch_id: branch.id,
        admission_status: parsed.data.admission_status,
        admission_date:
          parsed.data.admission_status === "accepted"
            ? new Date().toISOString()
            : null,
        notes: parsed.data.notes ?? null,
        created_by: admin.id,
      })
      .select("*, branch:branches(id, code, slug, name, short_name)")
      .single();

    if (insertErr || !student) {
      return NextResponse.json(
        { error: insertErr?.message ?? "Failed to create student record." },
        { status: 500 }
      );
    }

    await recordActivityLog({
      actor: admin,
      branchId: branch.id,
      action: "Student Added",
      entityType: "student",
      entityId: student.id,
      studentName: student.full_name,
      details: { student_id: student.student_id, branch_code: branch.code },
      ipAddress: extractRequestIp(request),
    });

    return NextResponse.json({ student }, { status: 201 });
  } catch (err) {
    console.error("[StudentsPOST] Error:", err);
    return NextResponse.json(
      { error: "Unexpected error adding student." },
      { status: 500 }
    );
  }
}
