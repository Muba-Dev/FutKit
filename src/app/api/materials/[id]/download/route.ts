import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const { id } = await params;
  const { data: material, error } = await supabase
    .from("materials")
    .select("id, file_path, title, verified, review_status, uploaded_by")
    .eq("id", id)
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!material) return NextResponse.json({ error: "Material not found." }, { status: 404 });

  const { data: { user } } = await supabase.auth.getUser();
  const isOwnerOrAdmin = user
    ? material.uploaded_by === user.id ||
      (await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle()).data?.role === "admin"
    : false;

  if (material.review_status !== "verified" && !material.verified && !isOwnerOrAdmin) {
    return NextResponse.json({ error: "This material is awaiting verification." }, { status: 403 });
  }

  const fileName = `${material.title.replace(/[^a-zA-Z0-9._-]+/g, "-").slice(0, 100)}${material.file_path.endsWith(".pdf") ? ".pdf" : ""}`;
  const { data: signed, error: signError } = await supabase.storage
    .from("materials")
    .createSignedUrl(material.file_path, 60, { download: fileName });

  if (signError || !signed) {
    return NextResponse.json({ error: signError?.message ?? "Could not create download link." }, { status: 500 });
  }

  return NextResponse.redirect(signed.signedUrl);
}
