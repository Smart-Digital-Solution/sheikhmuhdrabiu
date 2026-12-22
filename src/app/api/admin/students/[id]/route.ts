import { NextResponse } from "next/server";
import { canAdminAccessBranch, getCurrentAdmin } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { studentUpdateSchema } from "@/lib/validators";
import { extractRequestIp, recordActivityLog } from "@/lib/audit";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getCurrentAdmin();
  if (!admin || admin.must_change_password) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const supabase = await createServerSupabaseClient();
  const { data: student, error } = await supabase
    .from("students")
    .select("*, branch:branches(id, code, slug, name, short_name)")
    .eq("id", id)
    .maybeSingle();

  if (error || !student) {
    return NextResponse.json({ error: "Student record not found." }, { status: 404 });
  }
  if (!canAdminAccessBranch(admin, student.branch_id)) {
    return NextResponse.json(
      { error: "Forbidden: Cross-branch access denied." },
      { status: 403 }
    );
  }

  return NextResponse.json({ student });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getCurrentAdmin();
  if (!admin || admin.must_change_password) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const body = await request.json();
  const parsed = studentUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid update data." },
      { status: 400 }
    );
  }

  const adminClient = createAdminSupabaseClient();
  const { data: existing } = await adminClient
    .from("students")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: "Student record not found." }, { status: 404 });
  }
  if (!canAdminAccessBranch(admin, existing.branch_id)) {
    return NextResponse.json(
      { error: "Forbidden: You cannot modify another branch's student record." },
      { status: 403 }
    );
  }

  // Prevent branch transfer by non-super admins
  const targetBranchId =
    admin.role === "super_admin" && parsed.data.branch_id
      ? parsed.data.branch_id
      : existing.branch_id;

  const updateData: Record<string, unknown> = {
    ...parsed.data,
    branch_id: targetBranchId,
  };
  if (
    parsed.data.admission_status === "accepted" &&
    !existing.admission_date
  ) {
    updateData.admission_date = new Date().toISOString();
  }

  const { data: updated, error } = await adminClient
    .from("students")
    .update(updateData)
    .eq("id", id)
    .select("*, branch:branches(id, code, slug, name, short_name)")
    .single();

  if (error || !updated) {
    return NextResponse.json(
      { error: error?.message ?? "Failed to update student record." },
      { status: 500 }
    );
  }

  await recordActivityLog({
    actor: admin,
    branchId: updated.branch_id,
    action: "Student Edited",
    entityType: "student",
    entityId: updated.id,
    studentName: updated.full_name,
    details: { student_id: updated.student_id, changed_fields: Object.keys(parsed.data) },
    ipAddress: extractRequestIp(request),
  });

  return NextResponse.json({ student: updated });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getCurrentAdmin();
  if (!admin || admin.must_change_password) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Assistant admins cannot permanently delete student records
  if (admin.role === "assistant_admin") {
    return NextResponse.json(
      {
        error:
          "Forbidden: Only the Super Admin or Branch Head may delete permanent student records.",
      },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const adminClient = createAdminSupabaseClient();
  const { data: existing } = await adminClient
    .from("students")
    .select("id, student_id, full_name, branch_id")
    .eq("id", id)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: "Student record not found." }, { status: 404 });
  }
  if (!canAdminAccessBranch(admin, existing.branch_id)) {
    return NextResponse.json(
      { error: "Forbidden: Cross-branch deletion denied." },
      { status: 403 }
    );
  }

  const { error } = await adminClient.from("students").delete().eq("id", id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await recordActivityLog({
    actor: admin,
    branchId: existing.branch_id,
    action: "Student Deleted",
    entityType: "student",
    entityId: existing.id,
    studentName: existing.full_name,
    details: { student_id: existing.student_id },
    ipAddress: extractRequestIp(request),
  });

  return NextResponse.json({ deleted: true });
}
