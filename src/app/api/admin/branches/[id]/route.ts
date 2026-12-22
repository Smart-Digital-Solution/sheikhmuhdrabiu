import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { branchUpdateSchema } from "@/lib/validators";
import { extractRequestIp, recordActivityLog } from "@/lib/audit";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const admin = await getCurrentAdmin();
  if (!admin || admin.must_change_password) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (admin.role !== "super_admin") {
    return NextResponse.json(
      { error: "Forbidden: Only the Super Admin can edit branch configuration." },
      { status: 403 }
    );
  }

  const { id } = await context.params;
  const body = await request.json();
  const parsed = branchUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid branch details." },
      { status: 400 }
    );
  }

  const adminClient = createAdminSupabaseClient();
  const { data, error } = await adminClient
    .from("branches")
    .update(parsed.data)
    .eq("id", id)
    .select("*")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await recordActivityLog({
    actor: admin,
    branchId: id,
    action: "Branch Settings Updated",
    entityType: "branch",
    entityId: id,
    details: { name: data.name, admissions_open: data.admissions_open },
    ipAddress: extractRequestIp(request),
  });

  return NextResponse.json({ branch: data });
}
