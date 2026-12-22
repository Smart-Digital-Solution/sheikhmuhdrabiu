import { NextResponse } from "next/server";
import * as XLSX from "xlsx";
import { getCurrentAdmin } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { csvCell, formatDate } from "@/lib/utils";
import { extractRequestIp, recordActivityLog } from "@/lib/audit";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin || admin.must_change_password) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const format = (url.searchParams.get("format") || "xlsx").toLowerCase();
  const requestedBranchId = url.searchParams.get("branch_id") || "";
  const statusFilter = url.searchParams.get("status") || "";

  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from("students")
    .select("*, branch:branches(id, code, slug, name, short_name)")
    .order("created_at", { ascending: false });

  // STRICT branch isolation on export
  if (admin.role !== "super_admin") {
    query = query.eq("branch_id", admin.branch_id);
  } else if (requestedBranchId && requestedBranchId !== "all") {
    query = query.eq("branch_id", requestedBranchId);
  }

  if (
    statusFilter &&
    ["pending", "accepted", "declined"].includes(statusFilter)
  ) {
    query = query.eq("admission_status", statusFilter);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const rows = (data ?? []).map((row) => {
    const branch = Array.isArray(row.branch) ? row.branch[0] : row.branch;
    return {
      "Student ID": row.student_id,
      "Application Number": row.application_number ?? "Manual Entry",
      "Full Name": row.full_name,
      "Date of Birth": formatDate(row.date_of_birth),
      "Previous School": row.previous_school_name,
      "Student Phone": row.student_phone,
      "Guardian Phone": row.guardian_phone,
      Branch: branch?.name ?? "—",
      "Admission Status": row.admission_status.toUpperCase(),
      "Application Date": formatDate(row.application_date),
      "Admission Date": formatDate(row.admission_date),
    };
  });

  await recordActivityLog({
    actor: admin,
    branchId:
      admin.role === "super_admin"
        ? requestedBranchId && requestedBranchId !== "all"
          ? requestedBranchId
          : null
        : admin.branch_id,
    action: `Exported Student List (${format.toUpperCase()})`,
    entityType: "export",
    details: { format, count: rows.length, statusFilter },
    ipAddress: extractRequestIp(request),
  });

  const scopeTag =
    admin.role === "super_admin" && (!requestedBranchId || requestedBranchId === "all")
      ? "all-branches"
      : admin.branch?.code?.toLowerCase() ?? "branch";
  const dateStamp = new Date().toISOString().slice(0, 10);

  if (format === "csv") {
    const headers = rows.length
      ? Object.keys(rows[0])
      : [
          "Student ID",
          "Application Number",
          "Full Name",
          "Date of Birth",
          "Previous School",
          "Student Phone",
          "Guardian Phone",
          "Branch",
          "Admission Status",
          "Application Date",
          "Admission Date",
        ];

    const lines = [
      headers.map(csvCell).join(","),
      ...rows.map((r) =>
        headers.map((h) => csvCell(r[h as keyof typeof r])).join(",")
      ),
    ];

    return new NextResponse(lines.join("\r\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="msmr-students-${scopeTag}-${dateStamp}.csv"`,
        "Cache-Control": "no-store",
      },
    });
  }

  // Excel (.xlsx) export using SheetJS
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Students");
  const buffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }) as Buffer;

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="msmr-students-${scopeTag}-${dateStamp}.xlsx"`,
      "Cache-Control": "no-store",
    },
  });
}
