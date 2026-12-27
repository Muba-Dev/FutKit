import { NextResponse } from "next/server";
import { authorizeMaterial } from "@/lib/supabase/material-access";

const MIME_BY_EXT: Record<string, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  doc: "application/msword",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  ppt: "application/vnd.ms-powerpoint",
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  txt: "text/plain; charset=utf-8",
  md: "text/markdown; charset=utf-8",
};

function mimeFor(path: string) {
  const ext = path.split(".").pop()?.toLowerCase() ?? "";
  return MIME_BY_EXT[ext] ?? "application/octet-stream";
}

const INLINE_HEADERS = [
  "content-type",
  "content-length",
  "content-range",
  "accept-ranges",
  "etag",
  "last-modified",
];

/**
 * Inline, download-free file delivery for the in-app reader.
 * `?meta=1` returns metadata only; otherwise streams the file with
 * Content-Disposition: inline and HTTP Range support (for PDF.js paging).
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const access = await authorizeMaterial(id);
  if (!access.ok) {
    return NextResponse.json({ error: access.error }, { status: access.status });
  }

  const { material, signer } = access;
  const mimeType = mimeFor(material.file_path);
  const url = new URL(request.url);

  if (url.searchParams.get("meta") === "1") {
    return NextResponse.json({
      id: material.id,
      title: material.title,
      courseCode: material.courses?.code ?? "",
      courseTitle: material.courses?.title ?? "",
      type: material.type,
      session: material.session,
      semester: material.semester,
      topic: material.topic,
      sizeBytes: material.file_size_bytes,
      mimeType,
      verified: material.verified,
      updatedAt: material.reviewed_at ?? material.verified_at ?? material.created_at,
    });
  }

  // No `download` option: Storage returns inline disposition and correct Content-Type.
  const { data: signed, error: signError } = await signer.storage
    .from("materials")
    .createSignedUrl(material.file_path, 120);

  if (signError || !signed) {
    return NextResponse.json({ error: signError?.message ?? "Could not open file." }, { status: 500 });
  }

  const upstreamHeaders = new Headers();
  const range = request.headers.get("range");
  if (range) upstreamHeaders.set("Range", range);

  let upstream: Response;
  try {
    upstream = await fetch(signed.signedUrl, { headers: upstreamHeaders, cache: "no-store" });
  } catch {
    return NextResponse.json({ error: "Could not reach file storage. Check your connection and retry." }, { status: 502 });
  }

  if (!upstream.ok || !upstream.body) {
    return NextResponse.json({ error: "File could not be loaded from storage." }, { status: upstream.status === 404 ? 404 : 502 });
  }

  const headers = new Headers();
  for (const key of INLINE_HEADERS) {
    const value = upstream.headers.get(key);
    if (value) headers.set(key, value);
  }
  if (!headers.has("content-type")) headers.set("content-type", mimeType);
  headers.set("accept-ranges", "bytes");
  const safeName = material.title.replace(/[^a-zA-Z0-9._-]+/g, "-").slice(0, 100);
  const ext = material.file_path.split(".").pop()?.toLowerCase() ?? "";
  headers.set("content-disposition", `inline; filename="${safeName}${ext ? `.${ext}` : ""}"`);
  headers.set("cache-control", "private, max-age=60");
  headers.set("x-content-type-options", "nosniff");

  return new Response(upstream.body, { status: upstream.status, headers });
}
