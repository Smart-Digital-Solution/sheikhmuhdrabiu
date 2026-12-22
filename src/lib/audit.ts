import "server-only";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import type { AdminProfile } from "@/types/database";

interface LogPayload {
  actor: AdminProfile;
  branchId?: string | null;
  action: string;
  entityType: string;
  entityId?: string | null;
  studentName?: string | null;
  details?: Record<string, unknown>;
  ipAddress?: string | null;
}

export async function recordActivityLog(payload: LogPayload): Promise<void> {
  try {
    const adminClient = createAdminSupabaseClient();
    await adminClient.from("activity_logs").insert({
      actor_id: payload.actor.id,
      actor_name: payload.actor.full_name,
      actor_role: payload.actor.role,
      branch_id:
        payload.branchId !== undefined
          ? payload.branchId
          : payload.actor.branch_id,
      action: payload.action,
      entity_type: payload.entityType,
      entity_id: payload.entityId ?? null,
      student_name: payload.studentName ?? null,
      details: payload.details ?? {},
      ip_address: payload.ipAddress ?? null,
    });
  } catch (err) {
    // Do not break user operation if audit write fails, but log server-side
    console.error("[AuditLog] Failed to record activity:", err);
  }
}

export function extractRequestIp(request: Request): string | null {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() ?? null;
  return request.headers.get("x-real-ip");
}
