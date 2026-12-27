import { NextResponse } from "next/server";
import { authorizeMaterial } from "@/lib/supabase/material-access";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const access = await authorizeMaterial(id);
  if (!access.ok) {
    return NextResponse.json({ error: access.error }, { status: access.status });
  }

  const { material, signer } = access;
  const fileName = `${material.title.replace(/[^a-zA-Z0-9._-]+/g, "-").slice(0, 100)}${material.file_path.endsWith(".pdf") ? ".pdf" : ""}`;
  const { data: signed, error: signError } = await signer.storage
    .from("materials")
    .createSignedUrl(material.file_path, 60, { download: fileName });

  if (signError || !signed) {
    return NextResponse.json({ error: signError?.message ?? "Could not create download link." }, { status: 500 });
  }

  return NextResponse.redirect(signed.signedUrl);
}
