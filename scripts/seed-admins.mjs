/**
 * ==============================================================================
 * BOOTSTRAP SCRIPT: EXACTLY 11 ADMINISTRATOR ACCOUNTS
 * ==============================================================================
 * 1 Super Admin
 * 1 Sani Mai Nagge Branch Head
 * 4 Sani Mai Nagge Assistant Admins
 * 1 Goran Dutse Branch Head
 * 4 Goran Dutse Assistant Admins
 *
 * Run locally with:
 *   node --env-file=.env.local scripts/seed-admins.mjs
 *
 * SECURITY:
 * - Uses SUPABASE_SERVICE_ROLE_KEY strictly on the server/CLI.
 * - Forces must_change_password = true on every created account.
 * - Generates strong unique temporary passwords if not provided in env.
 * ==============================================================================
 */

import { createClient } from "@supabase/supabase-js";
import crypto from "node:crypto";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error(
    "ERROR: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in your environment."
  );
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
});

function generateTempPassword() {
  return "Msmr#" + crypto.randomBytes(9).toString("base64url") + "9";
}

async function main() {
  const { data: branches, error: branchErr } = await supabase
    .from("branches")
    .select("id, code, slug, name");

  if (branchErr || !branches || branches.length !== 2) {
    console.error("ERROR: Expected exactly 2 branches in DB. Run migrations first.", branchErr);
    process.exit(1);
  }

  const smn = branches.find((b) => b.code === "SMN");
  const gd = branches.find((b) => b.code === "GD");
  if (!smn || !gd) {
    console.error("ERROR: Branches SMN and GD must exist.");
    process.exit(1);
  }

  const defaultAssistantPass = process.env.SEED_ASSISTANT_DEFAULT_PASSWORD || "";

  const accounts = [
    // LEVEL 1: SUPER ADMIN (1)
    {
      email: process.env.SEED_SUPER_ADMIN_EMAIL || "superadmin@msmr-quran.edu.ng",
      username: process.env.SEED_SUPER_ADMIN_USERNAME || "superadmin",
      full_name: "School Super Administrator",
      role: "super_admin",
      branch_id: null,
      password: process.env.SEED_SUPER_ADMIN_PASSWORD || generateTempPassword(),
    },
    // LEVEL 2: BRANCH HEADS (2)
    {
      email: process.env.SEED_SMN_HEAD_EMAIL || "head.smn@msmr-quran.edu.ng",
      username: process.env.SEED_SMN_HEAD_USERNAME || "head.smn",
      full_name: "Sani Mai Nagge Branch Head",
      role: "branch_head",
      branch_id: smn.id,
      password: process.env.SEED_SMN_HEAD_PASSWORD || generateTempPassword(),
    },
    {
      email: process.env.SEED_GD_HEAD_EMAIL || "head.gd@msmr-quran.edu.ng",
      username: process.env.SEED_GD_HEAD_USERNAME || "head.gd",
      full_name: "Goran Dutse Branch Head",
      role: "branch_head",
      branch_id: gd.id,
      password: process.env.SEED_GD_HEAD_PASSWORD || generateTempPassword(),
    },
    // LEVEL 3: SANI MAI NAGGE ASSISTANT ADMINS (4)
    ...[1, 2, 3, 4].map((i) => ({
      email: `assistant${i}.smn@msmr-quran.edu.ng`,
      username: `smn.assistant${i}`,
      full_name: `Sani Mai Nagge Assistant Admin ${i}`,
      role: "assistant_admin",
      branch_id: smn.id,
      password: defaultAssistantPass || generateTempPassword(),
    })),
    // LEVEL 3: GORAN DUTSE ASSISTANT ADMINS (4)
    ...[1, 2, 3, 4].map((i) => ({
      email: `assistant${i}.gd@msmr-quran.edu.ng`,
      username: `gd.assistant${i}`,
      full_name: `Goran Dutse Assistant Admin ${i}`,
      role: "assistant_admin",
      branch_id: gd.id,
      password: defaultAssistantPass || generateTempPassword(),
    })),
  ];

  console.log("Provisioning the exact 11 administrator accounts...\n");
  const credentialsReport = [];

  for (const acc of accounts) {
    const { data: existing } = await supabase
      .from("admin_profiles")
      .select("id, username, email")
      .or(`username.eq.${acc.username},email.eq.${acc.email}`)
      .maybeSingle();

    if (existing) {
      console.log(`SKIP (already exists): ${acc.username} <${acc.email}>`);
      continue;
    }

    const { data: authData, error: authErr } = await supabase.auth.admin.createUser({
      email: acc.email,
      password: acc.password,
      email_confirm: true,
      user_metadata: {
        username: acc.username,
        full_name: acc.full_name,
        role: acc.role,
      },
    });

    if (authErr || !authData.user) {
      console.error(`FAIL auth.createUser for ${acc.email}:`, authErr?.message);
      continue;
    }

    const { error: profileErr } = await supabase.from("admin_profiles").insert({
      id: authData.user.id,
      username: acc.username,
      full_name: acc.full_name,
      email: acc.email,
      role: acc.role,
      branch_id: acc.branch_id,
      is_active: true,
      must_change_password: true,
    });

    if (profileErr) {
      console.error(`FAIL admin_profiles insert for ${acc.username}:`, profileErr.message);
      // Roll back auth user to avoid orphan
      await supabase.auth.admin.deleteUser(authData.user.id);
      continue;
    }

    credentialsReport.push({
      Role: acc.role,
      Username: acc.username,
      Email: acc.email,
      TemporaryPassword: acc.password,
    });
    console.log(`CREATED: ${acc.username} (${acc.role})`);
  }

  if (credentialsReport.length > 0) {
    console.log("\n==============================================================================");
    console.log("SAVE THESE ONE-TIME TEMPORARY CREDENTIALS SECURELY.");
    console.log("Every administrator will be FORCED to change their password on first login.");
    console.log("==============================================================================");
    console.table(credentialsReport);
  } else {
    console.log("\nAll 11 administrator accounts are already provisioned.");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
