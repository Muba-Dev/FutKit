import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

async function getAdminContext() {
  const client = await createClient();
  if (!client) return { response: NextResponse.json({ error: "Supabase is not configured." }, { status: 503 }) };

  const { data: { user }, error: authError } = await client.auth.getUser();
  if (authError || !user) {
    return { response: NextResponse.json({ error: "Sign in with an administrator account." }, { status: 401 }) };
  }

  const { data: profile, error: profileError } = await client
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  if (profileError) {
    return { response: NextResponse.json({ error: "Could not verify administrator access." }, { status: 500 }) };
  }
  if (profile?.role !== "admin") {
    return { response: NextResponse.json({ error: "Administrator access is required." }, { status: 403 }) };
  }

  const admin = createAdminClient();
  if (!admin) {
    return { response: NextResponse.json({ error: "Set SUPABASE_SERVICE_ROLE_KEY to enable account management." }, { status: 503 }) };
  }
  return { admin, userId: user.id };
}

export async function GET(request: Request) {
  const context = await getAdminContext();
  if ("response" in context) return context.response;

  const requestedPage = Number(new URL(request.url).searchParams.get("page") ?? "1");
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const pageSize = 50;
  const { data, error } = await context.admin.auth.admin.listUsers({ page, perPage: pageSize + 1 });
  if (error) return NextResponse.json({ error: "Could not load user accounts." }, { status: 502 });

  const authUsers = data.users.slice(0, pageSize);
  const { data: profiles, error: profileError } = await context.admin
    .from("profiles")
    .select("id, role")
    .in("id", authUsers.map(user => user.id));
  if (profileError) return NextResponse.json({ error: "Could not load user roles." }, { status: 502 });

  const rolesById = new Map((profiles ?? []).map(profile => [profile.id, profile.role]));
  const users = authUsers.flatMap(user => {
    const role = rolesById.get(user.id);
    return role === "student" || role === "rep" || role === "admin"
      ? [{ id: user.id, email: user.email ?? null, role, createdAt: user.created_at }]
      : [];
  }).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return NextResponse.json({ users, page, hasMore: data.users.length > pageSize });
}

export async function PATCH(request: Request) {
  const context = await getAdminContext();
  if ("response" in context) return context.response;
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return NextResponse.json({ error: "Role changes must come from the FUTKIT application." }, { status: 403 });
  }

  let body: { userId?: unknown; role?: unknown } | null;
  try {
    const parsed: unknown = await request.json();
    body = parsed && typeof parsed === "object" ? parsed as { userId?: unknown; role?: unknown } : null;
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }
  if (
    !body ||
    typeof body.userId !== "string" ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(body.userId) ||
    (body.role !== "student" && body.role !== "admin")
  ) {
    return NextResponse.json({ error: "Provide a valid user ID and a Student or Admin role." }, { status: 400 });
  }
  if (body.userId === context.userId) {
    return NextResponse.json({ error: "You cannot change your own administrator role." }, { status: 400 });
  }

  const { data: target, error: targetError } = await context.admin
    .from("profiles")
    .select("id, role")
    .eq("id", body.userId)
    .maybeSingle();
  if (targetError) return NextResponse.json({ error: "Could not find that account." }, { status: 502 });
  if (!target) return NextResponse.json({ error: "Account profile was not found." }, { status: 404 });

  if (target.role === "admin" && body.role === "student") {
    const { count, error: countError } = await context.admin
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "admin");
    if (countError) return NextResponse.json({ error: "Could not verify administrator count." }, { status: 502 });
    if ((count ?? 0) <= 1) {
      return NextResponse.json({ error: "At least one administrator account must remain." }, { status: 409 });
    }
  }

  const { error } = await context.admin
    .from("profiles")
    .update({ role: body.role })
    .eq("id", body.userId);
  if (error) return NextResponse.json({ error: "Could not update this account's role." }, { status: 502 });
  return NextResponse.json({ userId: body.userId, role: body.role });
}
