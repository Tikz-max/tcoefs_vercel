// Downloads for documents kept in Cloudflare R2 (Admin > Resources and
// Admin > Newsletters). Links to them read /tcoefs-resources/<folder>/<file>.pdf;
// when the bucket has no public address (NEXT_PUBLIC_R2_PUBLIC_BASE_URL),
// this sends the visitor to a short-lived signed link for the file instead.

import { GetObjectCommand, HeadObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { R2_BUCKET, R2_PUBLIC_BASE_URL, r2Client } from "@/lib/r2/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Only public documents can be fetched this way, never other files in the bucket. */
const FOLDERS = ["tcoefs-resources/tcoefs-pdfs/", "tcoefs-resources/newsletters/"];

const notFound = () =>
  new Response("This document is not available. Please contact tcoefs@unijos.edu.ng.", {
    status: 404,
    headers: { "content-type": "text/plain; charset=utf-8" },
  });

const safeDecode = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  const key = `tcoefs-resources/${path.map(safeDecode).join("/")}`;
  if (!FOLDERS.some((f) => key.startsWith(f)) || key.includes("..") || !key.toLowerCase().endsWith(".pdf")) return notFound();

  const encoded = key.split("/").map(encodeURIComponent).join("/");
  if (R2_PUBLIC_BASE_URL) return Response.redirect(`${R2_PUBLIC_BASE_URL}/${encoded}`, 302);

  try {
    await r2Client.send(new HeadObjectCommand({ Bucket: R2_BUCKET, Key: key }));
    const filename = key.split("/").pop()!.replace(/"/g, "");
    const url = await getSignedUrl(
      r2Client,
      new GetObjectCommand({
        Bucket: R2_BUCKET,
        Key: key,
        ResponseContentType: "application/pdf",
        ResponseContentDisposition: `inline; filename="${filename}"`,
      }),
      { expiresIn: 3600 },
    );
    return new Response(null, { status: 302, headers: { location: url, "cache-control": "private, max-age=600" } });
  } catch (err) {
    console.error("R2 download failed for", key, err);
    return notFound();
  }
}
