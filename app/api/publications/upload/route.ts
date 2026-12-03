import { NextRequest, NextResponse } from "next/server";
import { uploadResource } from "@/lib/r2/resources";
import { requireAdmin } from "@/lib/auth/admin";

export const runtime = "nodejs";

/** Admin-only: upload an open-access paper's PDF and return its public link. */
export async function POST(request: NextRequest) {
  const auth = await requireAdmin();
  if (!auth.ok) return auth.response;
  const file = (await request.formData()).get("file") as File | null;
  if (!file || !file.name.toLowerCase().endsWith(".pdf")) return NextResponse.json({ error: "Please choose a PDF file." }, { status: 400 });
  if (file.size > 4 * 1024 * 1024) return NextResponse.json({ error: "The PDF is larger than 4 MB. Please compress it first." }, { status: 400 });
  const name = `paper-${Date.now()}-${file.name.replace(/[^\w.-]+/g, "_")}`;
  const result = await uploadResource(name, Buffer.from(await file.arrayBuffer()), "application/pdf");
  if (!result.success || !result.publicUrl) return NextResponse.json({ error: result.error ?? "Upload failed." }, { status: 500 });
  return NextResponse.json({ url: result.publicUrl });
}
