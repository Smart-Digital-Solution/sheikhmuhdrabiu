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

  const { id } = await context.params;
  const adminClient = createAdminSupabaseClient();
  const { data: existing } = await adminClient
    .from("announcements")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: "Announcement not found." }, { status: 404 });
  }
  if (
    admin.role !== "super_admin" &&
    existing.branch_id !== admin.branch_id
  ) {
    return NextResponse.json(
      { error: "Forbidden: You can only edit announcements for your branch." },
      { status: 403 }
    );
  }

  const body = await request.json();
  const updatePayload: Record<string, unknown> = {};
  if (typeof body.title === "string") updatePayload.title = body.title.trim();
  if (typeof body.content === "string") updatePayload.content = body.content.trim();
  if (typeof body.is_published === "boolean")
    updatePayload.is_published = body.is_published;
  if (typeof body.publish_date === "string")
    updatePayload.publish_date = body.publish_date;
  if (body.expiry_date === null || typeof body.expiry_date === "string")
    updatePayload.expiry_date = body.expiry_date || null;

  const { data, error } = await adminClient
    .from("announcements")
    .update(updatePayload)
    .eq("id", id)
    .select("*, branch:branches(id, code, slug, name, short_name)")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await recordActivityLog({
    actor: admin,
    branchId: existing.branch_id,
    action: "Announcement Updated",
    entityType: "announcement",
    entityId: id,
    details: { title: data.title },
    ipAddress: extractRequestIp(request),
  });

  return NextResponse.json({ announcement: data });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getCurrentAdmin();
  if (!admin || admin.must_change_password) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const adminClient = createAdminSupabaseClient();
  const { data: existing } = await adminClient
    .from("announcements")
    .select("id, title, branch_id")
    .eq("id", id)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: "Announcement not found." }, { status: 404 });
  }
  if (
    admin.role !== "super_admin" &&
    existing.branch_id !== admin.branch_id
  ) {
    return NextResponse.json(
      { error: "Forbidden: You cannot delete announcements from another branch." },
      { status: 403 }
    );
  }

  const { error } = await adminClient.from("announcements").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await recordActivityLog({
    actor: admin,
    branchId: existing.branch_id,
    action: "Announcement Deleted",
    entityType: "announcement",
    entityId: id,
    details: { title: existing.title },
    ipAddress: extractRequestIp(request),
  });

  return NextResponse.json({ deleted: true });
}
