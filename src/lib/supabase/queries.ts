import type { SupabaseBrowserClient } from "./client";
import type { Role } from "@/types";

export type AuthProfile = {
  id: string;
  role: Role;
  departmentId: string | null;
  level: string | null;
  semester: string | null;
};

export type DbCourse = {
  id: string;
  code: string;
  title: string;
  units: number;
  level: string;
  semester: string;
  department_id: string | null;
};

export type DbMaterial = {
  id: string;
  course_id: string;
  type: "note" | "past_question" | "revision";
  title: string;
  session: string | null;
  file_path: string;
  file_size_bytes: number | null;
  verified: boolean;
  verified_by: string | null;
  verified_at: string | null;
  rejection_note: string | null;
  uploaded_by: string | null;
  created_at: string;
  courses?: { code: string; title: string; level: string } | null;
};

export async function getAuthProfile(client: SupabaseBrowserClient): Promise<AuthProfile | null> {
  const { data: { user } } = await client.auth.getUser();
  if (!user) return null;
  const { data, error } = await client
    .from("profiles")
    .select("id, role, department_id, level, semester")
    .eq("id", user.id)
    .maybeSingle();
  if (error || !data) return null;
  return {
    id: data.id,
    role: data.role as Role,
    departmentId: data.department_id,
    level: data.level,
    semester: data.semester,
  };
}

export async function listCourses(client: SupabaseBrowserClient): Promise<DbCourse[]> {
  const { data, error } = await client
    .from("courses")
    .select("id, code, title, units, level, semester, department_id")
    .order("level", { ascending: true })
    .order("code", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []) as DbCourse[];
}

export async function listMaterials(
  client: SupabaseBrowserClient,
  options: { verified?: boolean; courseId?: string } = {}
): Promise<DbMaterial[]> {
  let query = client
    .from("materials")
    .select("*, courses:course_id (code, title, level)")
    .order("created_at", { ascending: false })
    .limit(100);
  if (options.verified !== undefined) query = query.eq("verified", options.verified);
  if (options.courseId) query = query.eq("course_id", options.courseId);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data ?? []) as DbMaterial[];
}

export async function uploadMaterial(
  client: SupabaseBrowserClient,
  input: {
    userId: string;
    courseId: string;
    type: DbMaterial["type"];
    title: string;
    session: string;
    file: File;
  }
): Promise<DbMaterial> {
  const safeName = input.file.name.replace(/[^a-zA-Z0-9._-]+/g, "-").slice(0, 120);
  const path = `${input.userId}/${Date.now()}-${safeName}`;
  const { error: uploadError } = await client.storage
    .from("materials")
    .upload(path, input.file, { contentType: input.file.type, upsert: false });
  if (uploadError) throw new Error(`Upload failed: ${uploadError.message}`);

  const { data, error } = await client
    .from("materials")
    .insert({
      course_id: input.courseId,
      type: input.type,
      title: input.title.trim(),
      session: input.session.trim() || null,
      file_path: path,
      file_size_bytes: input.file.size,
      verified: false,
      uploaded_by: input.userId,
    })
    .select("*, courses:course_id (code, title, level)")
    .single();
  if (error) {
    await client.storage.from("materials").remove([path]);
    throw new Error(`Could not save material record: ${error.message}`);
  }
  return data as DbMaterial;
}

export async function reviewMaterial(
  client: SupabaseBrowserClient,
  id: string,
  decision: { verified: boolean; rejectionNote?: string }
): Promise<void> {
  const { error } = await client
    .from("materials")
    .update({
      verified: decision.verified,
      verified_at: decision.verified ? new Date().toISOString() : null,
      rejection_note: decision.verified ? null : decision.rejectionNote ?? null,
    })
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function removeMaterial(client: SupabaseBrowserClient, id: string): Promise<void> {
  const { data, error: fetchError } = await client
    .from("materials")
    .select("file_path")
    .eq("id", id)
    .maybeSingle();
  if (fetchError) throw new Error(fetchError.message);
  const { error: deleteError } = await client.from("materials").delete().eq("id", id);
  if (deleteError) throw new Error(deleteError.message);
  if (data?.file_path) {
    await client.storage.from("materials").remove([data.file_path]);
  }
}
