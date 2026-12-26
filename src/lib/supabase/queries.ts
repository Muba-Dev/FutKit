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
  departments?: {
    name: string;
    schools?: { code: string } | null;
  } | null;
};

export type DbMaterial = {
  id: string;
  course_id: string;
  type: "note" | "past_question" | "revision";
  title: string;
  session: string | null;
  semester: "1st" | "2nd" | null;
  topic: string | null;
  review_status: "draft" | "pending_review" | "verified" | "rejected";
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

function pickOne<T>(value: T | T[] | null | undefined): T | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

export async function listCourses(client: SupabaseBrowserClient): Promise<DbCourse[]> {
  const { data, error } = await client
    .from("courses")
    .select("id, code, title, units, level, semester, department_id, departments:department_id (name, schools:school_id (code))")
    .order("level", { ascending: true })
    .order("code", { ascending: true });
  if (error) throw new Error(error.message);
  return ((data ?? []) as any[]).map(row => {
    const dept = pickOne(row.departments);
    const school = pickOne(dept?.schools);
    return {
      id: row.id,
      code: row.code,
      title: row.title,
      units: row.units,
      level: row.level,
      semester: row.semester,
      department_id: row.department_id ?? null,
      departments: dept ? { name: dept.name, schools: school ? { code: school.code } : null } : null,
    } satisfies DbCourse;
  });
}

export async function listMaterials(
  client: SupabaseBrowserClient,
  options: { verified?: boolean; reviewStatus?: DbMaterial["review_status"]; courseId?: string } = {}
): Promise<DbMaterial[]> {
  let query = client
    .from("materials")
    .select("*, courses:course_id (code, title, level)")
    .order("created_at", { ascending: false })
    .limit(100);
  if (options.verified !== undefined) query = query.eq("verified", options.verified);
  if (options.reviewStatus) query = query.eq("review_status", options.reviewStatus);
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
    semester: "1st" | "2nd";
    topic: string;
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
      semester: input.semester,
      topic: input.topic.trim() || null,
      review_status: "pending_review",
      submitted_at: new Date().toISOString(),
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
  decision: { status: "verified" | "rejected"; rejectionNote?: string }
): Promise<void> {
  const { error } = await client
    .from("materials")
    .update({
      review_status: decision.status,
      reviewed_at: new Date().toISOString(),
      verified: decision.status === "verified",
      verified_at: decision.status === "verified" ? new Date().toISOString() : null,
      rejection_note: decision.status === "rejected" ? decision.rejectionNote ?? "Review required." : null,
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
