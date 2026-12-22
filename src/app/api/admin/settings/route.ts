import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { websiteSettingsSchema } from "@/lib/validators";
import { extractRequestIp, recordActivityLog } from "@/lib/audit";

export async function PATCH(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin || admin.must_change_password) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (admin.role !== "super_admin") {
    return NextResponse.json(
      { error: "Forbidden: Only the Super Admin can modify website settings." },
      { status: 403 }
    );
  }

  const body = await request.json();
  const parsed = websiteSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid website settings." },
      { status: 400 }
    );
  }

  const adminClient = createAdminSupabaseClient();
  const { data, error } = await adminClient
    .from("website_settings")
    .update({ ...parsed.data, updated_by: admin.id })
    .eq("id", 1)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await recordActivityLog({
    actor: admin,
    branchId: null,
    action: "Website Settings Updated",
    entityType: "website_settings",
    entityId: "1",
    ipAddress: extractRequestIp(request),
  });

  return NextResponse.json({ settings: data });
}
