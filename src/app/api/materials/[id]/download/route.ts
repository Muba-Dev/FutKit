import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const userClient = await createClient();
  const admin = createAdminClient();
  // Service role signs URLs only after our explicit access check passes;
  // direct client access to the private bucket remains governed by Storage RLS.
  const dataClient = admin ?? userClient;
  if (!dataClient) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const { id } = await params;
  const { data: material, error } = await dataClient
    .from("materials")
    .select("id, file_path, title, verified, uploaded_by")
    .eq("id", id)
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!material) return NextResponse.json({ error: "Material not found." }, { status: 404 });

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
    return NextResponse.json({ error: "This material is awaiting verification." }, { status: 403 });
  }

  const fileName = `${material.title.replace(/[^a-zA-Z0-9._-]+/g, "-").slice(0, 100)}${material.file_path.endsWith(".pdf") ? ".pdf" : ""}`;
  const { data: signed, error: signError } = await dataClient.storage
    .from("materials")
    .createSignedUrl(material.file_path, 60, { download: fileName });

  if (signError || !signed) {
    return NextResponse.json({ error: signError?.message ?? "Could not create download link." }, { status: 500 });
  }

  return NextResponse.redirect(signed.signedUrl);
}
