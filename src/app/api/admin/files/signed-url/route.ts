import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";

export async function GET(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin || admin.must_change_password) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const bucket = url.searchParams.get("bucket");
  const filePath = url.searchParams.get("path");

  if (
    !bucket ||
    !filePath ||
    !["student-passports", "student-certificates"].includes(bucket)
  ) {
    return NextResponse.json({ error: "Invalid file request." }, { status: 400 });
  }

  // Prevent directory traversal
  if (filePath.includes("..") || filePath.startsWith("/")) {
    return NextResponse.json({ error: "Invalid file path." }, { status: 400 });
  }

  const folderBranchSlug = filePath.split("/")[0];
  if (
    admin.role !== "super_admin" &&
    admin.branch?.slug !== folderBranchSlug
  ) {
    return NextResponse.json(
      { error: "Forbidden: You cannot access files belonging to another branch." },
      { status: 403 }
    );
  }

  const adminClient = createAdminSupabaseClient();
  const { data, error } = await adminClient.storage
    .from(bucket)
    .createSignedUrl(filePath, 300); // 5-minute temporary signed URL

  if (error || !data?.signedUrl) {
    return NextResponse.json(
      { error: "Could not generate signed URL for document." },
      { status: 404 }
    );
  }

  return NextResponse.json({ signedUrl: data.signedUrl });
}
