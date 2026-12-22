import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { statusLookupSchema } from "@/lib/validators";
import { isSupabaseConfigured } from "@/lib/constants";

export async function GET(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Database is not yet configured. Please set up Supabase credentials." },
      { status: 503 }
    );
  }

  const url = new URL(request.url);
  const parsed = statusLookupSchema.safeParse({
    application_number: url.searchParams.get("application_number") ?? "",
  });

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid application number." },
      { status: 400 }
    );
  }

  try {
    const supabase = await createServerSupabaseClient();
    const { data, error } = await supabase.rpc("check_admission_status", {
      p_application_number: parsed.data.application_number.toUpperCase(),
    });

    if (error) {
      console.error("[StatusLookup] RPC error:", error);
      return NextResponse.json(
        { error: "Unable to verify application status right now." },
        { status: 500 }
      );
    }

    const row = Array.isArray(data) ? data[0] : data;
    if (!row) {
      return NextResponse.json(
        {
          error:
            "No admission application was found with that application number. Please double-check and try again.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({ result: row });
  } catch (err) {
    console.error("[StatusLookup] Unexpected error:", err);
    return NextResponse.json(
      { error: "An unexpected error occurred." },
      { status: 500 }
    );
  }
}
