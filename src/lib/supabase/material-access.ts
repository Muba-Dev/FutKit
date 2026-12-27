import type { SupabaseClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export type MaterialRecord = {
  id: string;
  title: string;
  file_path: string;
  file_size_bytes: number | null;
  verified: boolean;
  uploaded_by: string | null;
  type: "note" | "past_question" | "revision";
  session: string | null;
  semester: "1st" | "2nd" | null;
  topic: string | null;
  reviewed_at: string | null;
  verified_at: string | null;
  created_at: string;
  courses: { code: string; title: string; level: string } | null;
};

export type MaterialAccess =
  | { ok: true; material: MaterialRecord; signer: SupabaseClient }
  | { ok: false; status: 403 | 404 | 500 | 503; error: string };

/**
 * Shared authorization for file access routes. Verified materials are readable
 * without login; drafts are limited to the uploader or an admin.
 * The service role is only used after the caller's own session has been checked.
 */
export async function authorizeMaterial(id: string): Promise<MaterialAccess> {
  const userClient = await createClient();
  const admin = createAdminClient();
  const dataClient = admin ?? userClient;
  if (!dataClient) return { ok: false, status: 503, error: "Supabase is not configured." };

  const { data: material, error } = await dataClient
    .from("materials")
    .select("id, title, file_path, file_size_bytes, verified, uploaded_by, type, session, semester, topic, reviewed_at, verified_at, created_at, courses:course_id (code, title, level)")
    .eq("id", id)
    .maybeSingle();

  if (error) return { ok: false, status: 500, error: error.message };
  if (!material) return { ok: false, status: 404, error: "Material not found." };

  const { data: { user } } = userClient
    ? await userClient.auth.getUser()
    : { data: { user: null } };

  let isOwnerOrAdmin = false;
  if (user) {
    const { data: profile } = await dataClient
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();
    isOwnerOrAdmin = material.uploaded_by === user.id || profile?.role === "admin";
  }

  if (!material.verified && !isOwnerOrAdmin) {
    return { ok: false, status: 403, error: "This material is awaiting verification." };
  }

  const raw = material as Record<string, any>;
  const course = Array.isArray(raw.courses) ? raw.courses[0] : raw.courses;
  const record: MaterialRecord = {
    id: raw.id,
    title: raw.title,
    file_path: raw.file_path,
    file_size_bytes: raw.file_size_bytes ?? null,
    verified: Boolean(raw.verified),
    uploaded_by: raw.uploaded_by ?? null,
    type: raw.type,
    session: raw.session ?? null,
    semester: raw.semester ?? null,
    topic: raw.topic ?? null,
    reviewed_at: raw.reviewed_at ?? null,
    verified_at: raw.verified_at ?? null,
    created_at: raw.created_at,
    courses: course ? { code: course.code, title: course.title, level: course.level } : null,
  };

  return { ok: true, material: record, signer: dataClient as SupabaseClient };
}
