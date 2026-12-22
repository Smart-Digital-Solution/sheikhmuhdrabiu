import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { screeningSchema } from "@/lib/validators";
import { extractRequestIp, recordActivityLog } from "@/lib/audit";

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin || admin.must_change_password) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from("screening_dates")
    .select("*, branch:branches(id, code, slug, name, short_name)")
    .order("screening_date", { ascending: true });

  if (admin.role !== "super_admin") {
    query = query.or(`branch_id.eq.${admin.branch_id},branch_id.is.null`);
  }

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ screeningDates: data ?? [] });
}

export async function POST(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin || admin.must_change_password) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Assistant admins can view screening dates; Branch Heads & Super Admin create/edit
  if (admin.role === "assistant_admin") {
    return NextResponse.json(
      { error: "Forbidden: Only the Super Admin or Branch Head can publish screening dates." },
      { status: 403 }
    );
  }

  const body = await request.json();
  const targetBranchId =
    admin.role === "super_admin"
      ? body.branch_id === "both" || !body.branch_id
        ? null
        : body.branch_id
      : admin.branch_id;

  const parsed = screeningSchema.safeParse({
    ...body,
    branch_id: targetBranchId,
  });
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid screening data." },
      { status: 400 }
    );
  }

  const adminClient = createAdminSupabaseClient();
  const { data, error } = await adminClient
    .from("screening_dates")
    .insert({
      title: parsed.data.title,
      screening_date: parsed.data.screening_date,
      screening_time: parsed.data.screening_time,
      venue: parsed.data.venue,
      instructions: parsed.data.instructions ?? null,
      branch_id: targetBranchId,
      is_published: parsed.data.is_published,
      created_by: admin.id,
    })
    .select("*, branch:branches(id, code, slug, name, short_name)")
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await recordActivityLog({
    actor: admin,
    branchId: targetBranchId,
    action: "Screening Date Created",
    entityType: "screening_date",
    entityId: data.id,
    details: { title: data.title, date: data.screening_date },
    ipAddress: extractRequestIp(request),
  });

  return NextResponse.json({ screeningDate: data }, { status: 201 });
}
