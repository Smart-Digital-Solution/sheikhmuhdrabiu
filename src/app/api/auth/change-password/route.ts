import { NextResponse } from "next/server";
import { changePasswordSchema } from "@/lib/validators";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { getDashboardPath, isServiceRoleConfigured } from "@/lib/constants";
import { extractRequestIp, recordActivityLog } from "@/lib/audit";
import type { AdminProfile } from "@/types/database";

export async function POST(request: Request) {
  if (!isServiceRoleConfigured()) {
    return NextResponse.json(
      { error: "Authentication service is not configured." },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const parsed = changePasswordSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid password." },
        { status: 400 }
      );
    }

    const supabase = await createServerSupabaseClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Active session required to change password." },
        { status: 401 }
      );
    }

    const { error: updateErr } = await supabase.auth.updateUser({
      password: parsed.data.new_password,
    });

    if (updateErr) {
      return NextResponse.json({ error: updateErr.message }, { status: 400 });
    }

    const adminClient = createAdminSupabaseClient();
    const { data: profile } = await adminClient
      .from("admin_profiles")
      .update({ must_change_password: false })
      .eq("id", user.id)
      .select(
        "id, username, full_name, email, phone, role, branch_id, is_active, must_change_password, last_login_at, created_by, created_at, updated_at, branch:branches(id, code, slug, name, short_name, is_main, address, phone, email, description, admissions_open, created_at, updated_at)"
      )
      .maybeSingle();

    const normalizedBranch = profile
      ? Array.isArray(profile.branch)
        ? profile.branch[0] ?? null
        : profile.branch ?? null
      : null;

    if (profile) {
      await recordActivityLog({
        actor: { ...profile, branch: normalizedBranch } as AdminProfile,
        action: "Password Changed",
        entityType: "admin_profile",
        entityId: profile.id,
        ipAddress: extractRequestIp(request),
      });
    }

    return NextResponse.json({
      message: "Password updated successfully.",
      redirectTo: profile
        ? getDashboardPath(profile.role, normalizedBranch?.slug)
        : "/login",
    });
  } catch (err) {
    console.error("[ChangePassword] Error:", err);
    return NextResponse.json(
      { error: "Failed to update password." },
      { status: 500 }
    );
  }
}
