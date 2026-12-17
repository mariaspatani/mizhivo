import { createClient } from "@supabase/supabase-js";
import { createServerFn } from "@tanstack/react-start";
import type { Database } from "@/integrations/supabase/types";

import { ALL_ROLES, isEducatorRole, type Role } from "@/lib/auth";

function normalizeRole(value: unknown): Role | null {
  return typeof value === "string" && (ALL_ROLES as string[]).includes(value)
    ? (value as Role)
    : null;
}

function randomCode(len = 6): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let out = "";
  for (let i = 0; i < len; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

function familyCode(): string {
  return `ABL-${randomCode(6)}`;
}

export const ensureUserProfileServer = createServerFn({ method: "POST" })
  .inputValidator((d: { accessToken: string; preferredRole?: Role | undefined }) => d)
  .handler(async ({ data }) => {
    const supabaseUrl =
      process.env["VITE_SUPABASE_URL"] || process.env["SUPABASE_URL"] || "";
    const serviceRoleKey = process.env["SUPABASE_SERVICE_ROLE_KEY"] || "";

    if (!supabaseUrl || !serviceRoleKey) {
      return { ok: false as const, reason: "no_service_role" as const };
    }

    const admin = createClient<Database>(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });

    const { data: userRes, error: authErr } = await admin.auth.getUser(data.accessToken);
    if (authErr || !userRes?.user) {
      return {
        ok: false as const,
        reason: "invalid_token" as const,
        error: authErr?.message ?? "Invalid session token",
      };
    }

    const authUser = userRes.user;
    const meta = authUser.user_metadata ?? {};
    const metaRole = normalizeRole(meta["role"]);

    const { data: existingProfile } = await admin
      .from("profiles")
      .select("id, full_name, email, role, child_name, family_code, avatar")
      .eq("id", authUser.id)
      .maybeSingle();

    const { data: existingRoleRow } = await admin
      .from("user_roles")
      .select("role")
      .eq("user_id", authUser.id)
      .maybeSingle();

    const resolvedRole: Role =
      metaRole ??
      normalizeRole(existingProfile?.role) ??
      normalizeRole(existingRoleRow?.role) ??
      data.preferredRole ??
      "student";

    const fullName =
      existingProfile?.full_name?.trim() ||
      (meta["full_name"] as string)?.trim() ||
      (meta["fullName"] as string)?.trim() ||
      authUser.email?.split("@")[0] ||
      "AbleVerse User";

    const fcode =
      existingProfile?.family_code ||
      (meta["family_code"] as string) ||
      familyCode();

    const childName =
      resolvedRole === "student"
        ? existingProfile?.child_name || (meta["child_name"] as string) || fullName
        : existingProfile?.child_name ?? null;

    let profileRow = existingProfile;
    if (!profileRow) {
      const { data: inserted, error: insertErr } = await admin
        .from("profiles")
        .insert({
          id: authUser.id,
          email: authUser.email ?? "",
          full_name: fullName,
          role: resolvedRole,
          child_name: childName,
          family_code: fcode,
        })
        .select("id, full_name, email, role, child_name, family_code, avatar")
        .single();

      if (insertErr) {
        return {
          ok: false as const,
          reason: "db_error" as const,
          error: `${insertErr.code ?? ""} ${insertErr.message}`.trim(),
        };
      }
      profileRow = inserted;
    } else if (!profileRow.role || (!profileRow.email && authUser.email)) {
      await admin
        .from("profiles")
        .update({
          role: profileRow.role ?? resolvedRole,
          email: profileRow.email || authUser.email || "",
        })
        .eq("id", authUser.id);
    }

    if (!existingRoleRow) {
      await admin
        .from("user_roles")
        .insert({ user_id: authUser.id, role: resolvedRole });
    }

    let dbStudent = null;
    if (resolvedRole === "student") {
      const { data: existingSp } = await admin
        .from("student_profiles")
        .select("*")
        .eq("user_id", authUser.id)
        .maybeSingle();

      if (existingSp) {
        dbStudent = existingSp;
      } else {
        const ageVal = typeof meta["age"] === "number" ? meta["age"] : null;
        const langVal = (meta["language"] as string) || "en";
        const { data: createdSp } = await admin
          .from("student_profiles")
          .insert({
            user_id: authUser.id,
            age: ageVal,
            preferred_language: langVal,
            connection_code: randomCode(),
          })
          .select("*")
          .maybeSingle();
        dbStudent = createdSp;
      }

      const { data: existingFam } = await admin
        .from("families")
        .select("id")
        .eq("student_id", authUser.id)
        .maybeSingle();
      if (!existingFam) {
        await admin
          .from("families")
          .insert({
            family_code: fcode,
            student_id: authUser.id,
            qr_value: JSON.stringify({ familyCode: fcode }),
          });
      }
    } else if (resolvedRole === "parent") {
      const { data: existingPp } = await admin
        .from("parent_profiles")
        .select("user_id")
        .eq("user_id", authUser.id)
        .maybeSingle();
      if (!existingPp) {
        await admin.from("parent_profiles").insert({ user_id: authUser.id });
      }
    } else if (isEducatorRole(resolvedRole)) {
      const { data: existingTp } = await admin
        .from("teacher_profiles")
        .select("user_id")
        .eq("user_id", authUser.id)
        .maybeSingle();
      if (!existingTp) {
        await admin.from("teacher_profiles").insert({
          user_id: authUser.id,
          institution: (meta["institution"] as string) || "",
          specialization: resolvedRole,
          teacher_code: randomCode(),
        });
      }
    }

    return {
      ok: true as const,
      role: resolvedRole,
      dbProfile: profileRow,
      dbStudent,
    };
  });

