import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { extractRequestIp, recordActivityLog } from "@/lib/audit";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getCurrentAdmin();
  if (!admin || admin.must_change_password) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (admin.role === "assistant_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const adminClient = createAdminSupabaseClient();
  const { data: existing } = await adminClient
    .from("screening_dates")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: "Screening date not found." }, { status: 404 });
  }
  if (
    admin.role !== "super_admin" &&
    existing.branch_id !== admin.branch_id
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await request.json();
  const updatePayload: Record<string, unknown> = {};
  if (typeof body.title === "string") updatePayload.title = body.title.trim();
  if (typeof body.screening_date === "string")
    updatePayload.screening_date = body.screening_date;
  if (typeof body.screening_time === "string")
    updatePayload.screening_time = body.screening_time.trim();
  if (typeof body.venue === "string") updatePayload.venue = body.venue.trim();
  if (typeof body.instructions === "string" || body.instructions === null)
    updatePayload.instructions = body.instructions;
  if (typeof body.is_published === "boolean")
    updatePayload.is_published = body.is_published;

  const { data, error } = await adminClient
    .from("screening_dates")
    .update(updatePayload)
    .eq("id", id)
    .select("*, branch:branches(id, code, slug, name, short_name)")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await recordActivityLog({
    actor: admin,
    branchId: existing.branch_id,
    action: "Screening Date Updated",
    entityType: "screening_date",
    entityId: id,
    details: { title: data.title },
    ipAddress: extractRequestIp(request),
  });

  return NextResponse.json({ screeningDate: data });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getCurrentAdmin();
  if (!admin || admin.must_change_password) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (admin.role === "assistant_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const adminClient = createAdminSupabaseClient();
  const { data: existing } = await adminClient
    .from("screening_dates")
    .select("id, title, branch_id")
    .eq("id", id)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: "Screening date not found." }, { status: 404 });
  }
  if (
    admin.role !== "super_admin" &&
    existing.branch_id !== admin.branch_id
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { error } = await adminClient.from("screening_dates").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await recordActivityLog({
    actor: admin,
    branchId: existing.branch_id,
    action: "Screening Date Deleted",
    entityType: "screening_date",
    entityId: id,
    details: { title: existing.title },
    ipAddress: extractRequestIp(request),
  });

  return NextResponse.json({ deleted: true });
}
