import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createAdminSchema } from "@/lib/validators";
import { extractRequestIp, recordActivityLog } from "@/lib/audit";

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin || admin.must_change_password) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (admin.role === "assistant_admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const adminClient = createAdminSupabaseClient();
  let query = adminClient
    .from("admin_profiles")
    .select(
      "id, username, full_name, email, phone, role, branch_id, is_active, must_change_password, last_login_at, created_at, branch:branches(id, code, slug, name, short_name)"
    )
    .order("created_at", { ascending: true });

  if (admin.role === "branch_head") {
    query = query
      .eq("branch_id", admin.branch_id)
      .eq("role", "assistant_admin");
  }

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ admins: data ?? [] });
}

export async function POST(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin || admin.must_change_password) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (admin.role === "assistant_admin") {
    return NextResponse.json(
      { error: "Forbidden: Assistant Admins cannot create administrator accounts." },
      { status: 403 }
    );
  }

  const body = await request.json();
  const parsed = createAdminSchema.safeParse({
    ...body,
    branch_id:
      admin.role === "branch_head" ? admin.branch_id : body.branch_id,
    role:
      admin.role === "branch_head" ? "assistant_admin" : body.role,
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid account details." },
      { status: 400 }
    );
  }

  // Extra server-side enforcement: Branch Head can ONLY create assistant_admin in own branch
  if (admin.role === "branch_head") {
    if (
      parsed.data.role !== "assistant_admin" ||
      parsed.data.branch_id !== admin.branch_id
    ) {
      return NextResponse.json(
        {
          error:
            "Forbidden: Branch Heads can only create Assistant Admin accounts for their own branch.",
        },
        { status: 403 }
      );
    }
  }

  const adminClient = createAdminSupabaseClient();

  const { data: authData, error: authErr } =
    await adminClient.auth.admin.createUser({
      email: parsed.data.email,
      password: parsed.data.temporary_password,
      email_confirm: true,
      user_metadata: {
        username: parsed.data.username,
        full_name: parsed.data.full_name,
        role: parsed.data.role,
      },
    });

  if (authErr || !authData.user) {
    return NextResponse.json(
      { error: authErr?.message ?? "Could not create auth account." },
      { status: 400 }
    );
  }

  const { data: profile, error: profileErr } = await adminClient
    .from("admin_profiles")
    .insert({
      id: authData.user.id,
      username: parsed.data.username,
      full_name: parsed.data.full_name,
      email: parsed.data.email,
      phone: parsed.data.phone ?? "",
      role: parsed.data.role,
      branch_id: parsed.data.branch_id,
      is_active: true,
      must_change_password: true,
      created_by: admin.id,
    })
    .select(
      "id, username, full_name, email, phone, role, branch_id, is_active, must_change_password, created_at, branch:branches(id, code, slug, name, short_name)"
    )
    .single();

  if (profileErr || !profile) {
    // Roll back auth user to prevent orphaned accounts
    await adminClient.auth.admin.deleteUser(authData.user.id);
    return NextResponse.json(
      { error: profileErr?.message ?? "Account quota limit reached." },
      { status: 400 }
    );
  }

  await recordActivityLog({
    actor: admin,
    branchId: parsed.data.branch_id,
    action: "Administrator Account Created",
    entityType: "admin_profile",
    entityId: profile.id,
    details: {
      username: profile.username,
      role: profile.role,
    },
    ipAddress: extractRequestIp(request),
  });

  return NextResponse.json({ admin: profile }, { status: 201 });
}
