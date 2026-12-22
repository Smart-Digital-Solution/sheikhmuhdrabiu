import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { getCurrentAdmin } from "@/lib/auth";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { announcementSchema } from "@/lib/validators";
import {
  ALLOWED_CERTIFICATE_TYPES,
  MAX_ANNOUNCEMENT_FILE_SIZE,
} from "@/lib/constants";
import { sanitizeFilename, verifyMagicBytes } from "@/lib/utils";
import { extractRequestIp, recordActivityLog } from "@/lib/audit";

export const runtime = "nodejs";

export async function GET() {
  const admin = await getCurrentAdmin();
  if (!admin || admin.must_change_password) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await createServerSupabaseClient();
  let query = supabase
    .from("announcements")
    .select("*, branch:branches(id, code, slug, name, short_name)")
    .order("created_at", { ascending: false });

  if (admin.role !== "super_admin") {
    query = query.or(`branch_id.eq.${admin.branch_id},branch_id.is.null`);
  }

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ announcements: data ?? [] });
}

export async function POST(request: Request) {
  const admin = await getCurrentAdmin();
  if (!admin || admin.must_change_password) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const fd = await request.formData();
    const rawBranchId = fd.get("branch_id")?.toString() || "";
    const targetBranchId =
      admin.role === "super_admin"
        ? rawBranchId === "both" || rawBranchId === ""
          ? null
          : rawBranchId
        : admin.branch_id;

    const parsed = announcementSchema.safeParse({
      title: fd.get("title"),
      content: fd.get("content"),
      branch_id: targetBranchId,
      is_published: fd.get("is_published") !== "false",
      publish_date:
        fd.get("publish_date")?.toString() || new Date().toISOString().slice(0, 10),
      expiry_date: fd.get("expiry_date")?.toString() || null,
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid announcement data." },
        { status: 400 }
      );
    }

    const adminClient = createAdminSupabaseClient();
    const folderPrefix =
      admin.role === "super_admin"
        ? "global"
        : admin.branch?.slug ?? "branch";

    let imagePath: string | null = null;
    let documentPath: string | null = null;

    const imageFile = fd.get("image");
    if (imageFile instanceof File && imageFile.size > 0) {
      if (
        !["image/jpeg", "image/jpg", "image/png"].includes(imageFile.type) ||
        imageFile.size > MAX_ANNOUNCEMENT_FILE_SIZE
      ) {
        return NextResponse.json(
          { error: "Announcement image must be JPG/JPEG/PNG under 10 MB." },
          { status: 400 }
        );
      }
      const buf = Buffer.from(await imageFile.arrayBuffer());
      if (!verifyMagicBytes(buf, imageFile.type)) {
        return NextResponse.json({ error: "Invalid image file." }, { status: 400 });
      }
      imagePath = `${folderPrefix}/${crypto.randomUUID()}-${sanitizeFilename(imageFile.name)}`;
      const { error: uErr } = await adminClient.storage
        .from("public-announcements")
        .upload(imagePath, buf, { contentType: imageFile.type });
      if (uErr) {
        return NextResponse.json({ error: "Image upload failed." }, { status: 500 });
      }
    }

    const docFile = fd.get("document");
    if (docFile instanceof File && docFile.size > 0) {
      if (
        !ALLOWED_CERTIFICATE_TYPES.includes(docFile.type) ||
        docFile.size > MAX_ANNOUNCEMENT_FILE_SIZE
      ) {
        return NextResponse.json(
          { error: "Attachment must be PDF or image under 10 MB." },
          { status: 400 }
        );
      }
      const buf = Buffer.from(await docFile.arrayBuffer());
      if (!verifyMagicBytes(buf, docFile.type)) {
        return NextResponse.json({ error: "Invalid attachment file." }, { status: 400 });
      }
      documentPath = `${folderPrefix}/${crypto.randomUUID()}-${sanitizeFilename(docFile.name)}`;
      const { error: dErr } = await adminClient.storage
        .from("public-announcements")
        .upload(documentPath, buf, { contentType: docFile.type });
      if (dErr) {
        return NextResponse.json({ error: "Document upload failed." }, { status: 500 });
      }
    }

    const { data, error } = await adminClient
      .from("announcements")
      .insert({
        title: parsed.data.title,
        content: parsed.data.content,
        branch_id: targetBranchId,
        image_path: imagePath,
        document_path: documentPath,
        is_published: parsed.data.is_published,
        publish_date: parsed.data.publish_date,
        expiry_date: parsed.data.expiry_date,
        created_by: admin.id,
      })
      .select("*, branch:branches(id, code, slug, name, short_name)")
      .single();

    if (error) return NextResponse.json({ error: error.message }, { status: 500 });

    await recordActivityLog({
      actor: admin,
      branchId: targetBranchId,
      action: parsed.data.is_published
        ? "Announcement Published"
        : "Announcement Draft Saved",
      entityType: "announcement",
      entityId: data.id,
      details: { title: data.title },
      ipAddress: extractRequestIp(request),
    });

    return NextResponse.json({ announcement: data }, { status: 201 });
  } catch (err) {
    console.error("[AnnouncementsPOST] Error:", err);
    return NextResponse.json(
      { error: "Failed to create announcement." },
      { status: 500 }
    );
  }
}
