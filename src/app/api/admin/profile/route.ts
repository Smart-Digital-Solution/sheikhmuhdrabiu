import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentAdmin } from "@/lib/auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { extractRequestIp, recordActivityLog } from "@/lib/audit";

const profileSchema = z.object({
  full_name: z.string().trim().min(3).max(120),
  phone: z.string().trim().max(30).optional().default(""),
});

export async function PATCH(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const parsed = profileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid profile data." },
      { status: 400 }
    );
  }

  const adminClient = createAdminSupabaseClient();
  const { data, error } = await adminClient
    .from("admin_profiles")
    .update({
      full_name: parsed.data.full_name,
      phone: parsed.data.phone,
    })
    .eq("id", admin.id)
    .select("id, full_name, phone, username, email, role")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await recordActivityLog({
    actor: admin,
    action: "Own Profile Updated",
    entityType: "admin_profile",
    entityId: admin.id,
    ipAddress: extractRequestIp(request),
  });

  return NextResponse.json({ profile: data });
}
