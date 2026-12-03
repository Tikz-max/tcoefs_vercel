import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
// Light protection against repeated submissions from one address.
const recent = new Map<string, number[]>();

/** Newsletter sign-up: adds an email to the subscribers list. */
export async function POST(request: Request) {
  let body: { email?: unknown; name?: unknown; source?: unknown; website?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }
  // Honeypot field: people never fill it in, bots do.
  if (typeof body.website === "string" && body.website.trim()) return NextResponse.json({ ok: true });

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const name = typeof body.name === "string" ? body.name.trim().slice(0, 120) || null : null;
  const source = typeof body.source === "string" ? body.source.trim().slice(0, 60) || null : null;
  if (!EMAIL.test(email) || email.length > 254) {
    return NextResponse.json({ ok: false, error: "Please enter a valid email address." }, { status: 400 });
  }

  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < 10 * 60_000);
  if (hits.length >= 5) {
    return NextResponse.json({ ok: false, error: "Too many attempts. Please try again later." }, { status: 429 });
  }
  recent.set(ip, [...hits, now]);

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return NextResponse.json({ ok: false, error: "Sign-up is not available yet." }, { status: 503 });
  const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error } = await db.from("subscribers").insert([{ email, name, source }]);
  // Already subscribed counts as success (and does not reveal who is on the list).
  if (error && error.code !== "23505") {
    const missing = error.code === "42P01" || error.code === "PGRST205";
    return NextResponse.json(
      { ok: false, error: missing ? "Sign-up is not available yet. Please email tcoefs@unijos.edu.ng." : "Something went wrong. Please try again." },
      { status: missing ? 503 : 500 },
    );
  }
  return NextResponse.json({ ok: true });
}
