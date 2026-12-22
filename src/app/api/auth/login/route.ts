import { NextResponse } from "next/server";
import { loginSchema } from "@/lib/validators";
import {
  getDashboardPath,
  isServiceRoleConfigured,
  isSupabaseConfigured,
} from "@/lib/constants";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { extractRequestIp, recordActivityLog } from "@/lib/audit";
import type { AdminProfile } from "@/types/database";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!isSupabaseConfigured() || !isServiceRoleConfigured()) {
    return NextResponse.json(
      {
        error:
          "Authentication service is not yet configured. Please set up Supabase credentials in .env.local.",
      },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid login details." },
        { status: 400 }
      );
    }

    const rawIdentifier = parsed.data.identifier.trim().toLowerCase();
    const adminClient = createAdminSupabaseClient();

    // Secure server-side username -> email lookup (never exposed publicly)
    let email = rawIdentifier;
    if (!rawIdentifier.includes("@")) {
      const { data: lookup } = await adminClient
        .from("admin_profiles")
        .select("email, is_active")
        .eq("username", rawIdentifier)
        .maybeSingle();

      if (!lookup) {
        return NextResponse.json(
          { error: "Invalid username/email or password." },
          { status: 401 }
        );
      }
      if (!lookup.is_active) {
        return NextResponse.json(
          { error: "This administrator account has been deactivated." },
          { status: 403 }
        );
      }
      email = lookup.email;
    }

    const supabase = await createServerSupabaseClient();
    const { data: authData, error: signInErr } =
      await supabase.auth.signInWithPassword({
        email,
        password: parsed.data.password,
      });

    if (signInErr || !authData.user) {
      return NextResponse.json(
        { error: "Invalid username/email or password." },
        { status: 401 }
      );
    }

    const { data: profile } = await adminClient
      .from("admin_profiles")
      .select(
        "id, username, full_name, email, phone, role, branch_id, is_active, must_change_password, last_login_at, created_by, created_at, updated_at, branch:branches(id, code, slug, name, short_name, is_main, address, phone, email, description, admissions_open, created_at, updated_at)"
      )
      .eq("id", authData.user.id)
      .maybeSingle();

    if (!profile || !profile.is_active) {
      await supabase.auth.signOut();
      return NextResponse.json(
        {
          error:
            "This account is not active or lacks administrator privileges.",
        },
        { status: 403 }
      );
    }

    await adminClient
      .from("admin_profiles")
      .update({ last_login_at: new Date().toISOString() })
      .eq("id", profile.id);

    const normalizedBranch = Array.isArray(profile.branch)
      ? profile.branch[0] ?? null
      : profile.branch ?? null;

    const actorProfile = {
      ...profile,
      branch: normalizedBranch,
    } as AdminProfile;

    await recordActivityLog({
      actor: actorProfile,
      action: "Administrator Login",
      entityType: "auth_session",
      entityId: profile.id,
      ipAddress: extractRequestIp(request),
    });

    const redirectTo = profile.must_change_password
      ? "/change-password"
      : getDashboardPath(profile.role, normalizedBranch?.slug);

    return NextResponse.json({
      redirectTo,
      mustChangePassword: profile.must_change_password,
    });
  } catch (err) {
    console.error("[AuthLogin] Unexpected error:", err);
    return NextResponse.json(
      { error: "Unable to sign in right now. Please try again." },
      { status: 500 }
    );
  }
}
