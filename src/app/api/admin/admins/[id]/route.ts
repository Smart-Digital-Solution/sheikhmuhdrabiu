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

  const { data: target } = await adminClient
    .from("admin_profiles")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!target) {
    return NextResponse.json({ error: "Administrator not found." }, { status: 404 });
  }

  // Branch Head can ONLY manage assistant_admin inside their own branch
  if (admin.role === "branch_head") {
    if (
      target.role !== "assistant_admin" ||
      target.branch_id !== admin.branch_id
    ) {
      return NextResponse.json(
        {
          error:
            "Forbidden: Branch Heads can only manage Assistant Admins in their own branch.",
        },
        { status: 403 }
      );
    }
  }

  const body = await request.json();

  // Prevent disabling own super_admin account
  if (target.id === admin.id && body.is_active === false) {
    return NextResponse.json(
      { error: "You cannot deactivate your own active session account." },
      { status: 400 }
    );
  }

  // Password reset action
  if (typeof body.new_temporary_password === "string") {
    if (body.new_temporary_password.length < 8) {
      return NextResponse.json(
        { error: "Temporary password must be at least 8 characters." },
        { status: 400 }
      );
    }
    const { error: pwErr } = await adminClient.auth.admin.updateUserById(id, {
      password: body.new_temporary_password,
    });
    if (pwErr) {
      return NextResponse.json({ error: pwErr.message }, { status: 400 });
    }
    await adminClient
      .from("admin_profiles")
      .update({ must_change_password: true })
      .eq("id", id);

    await recordActivityLog({
      actor: admin,
      branchId: target.branch_id,
      action: "Administrator Password Reset",
      entityType: "admin_profile",
      entityId: target.id,
      details: { username: target.username },
      ipAddress: extractRequestIp(request),
    });

    return NextResponse.json({ reset: true });
  }

  const updates: Record<string, unknown> = {};
  if (typeof body.is_active === "boolean") updates.is_active = body.is_active;
  if (typeof body.full_name === "string" && body.full_name.trim().length >= 3)
    updates.full_name = body.full_name.trim();
  if (typeof body.phone === "string") updates.phone = body.phone.trim();

  const { data: updated, error } = await adminClient
    .from("admin_profiles")
    .update(updates)
    .eq("id", id)
    .select(
      "id, username, full_name, email, phone, role, branch_id, is_active, must_change_password, last_login_at, created_at"
    )
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await recordActivityLog({
    actor: admin,
    branchId: target.branch_id,
    action:
      typeof body.is_active === "boolean"
        ? body.is_active
          ? "Administrator Activated"
          : "Administrator Deactivated"
        : "Administrator Profile Updated",
    entityType: "admin_profile",
    entityId: target.id,
    details: { username: target.username },
    ipAddress: extractRequestIp(request),
  });

  return NextResponse.json({ admin: updated });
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
  if (id === admin.id) {
    return NextResponse.json(
      { error: "You cannot delete your own administrator account." },
      { status: 400 }
    );
  }

  const adminClient = createAdminSupabaseClient();
  const { data: target } = await adminClient
    .from("admin_profiles")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!target) {
    return NextResponse.json({ error: "Account not found." }, { status: 404 });
  }
  if (target.role === "super_admin") {
    return NextResponse.json(
      { error: "The Super Admin account cannot be removed." },
      { status: 403 }
    );
  }
  if (
    admin.role === "branch_head" &&
    (target.role !== "assistant_admin" || target.branch_id !== admin.branch_id)
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { error } = await adminClient.auth.admin.deleteUser(id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await recordActivityLog({
    actor: admin,
    branchId: target.branch_id,
    action: "Administrator Removed",
    entityType: "admin_profile",
    entityId: id,
    details: { username: target.username, role: target.role },
    ipAddress: extractRequestIp(request),
  });

  return NextResponse.json({ deleted: true });
}
