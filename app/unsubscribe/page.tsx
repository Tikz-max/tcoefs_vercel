import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

export const metadata: Metadata = { title: "Unsubscribe", robots: { index: false } };
export const dynamic = "force-dynamic";

async function unsubscribe(token: string) {
  if (!/^[0-9a-f-]{36}$/i.test(token)) return false;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) return false;
  try {
    const db = createClient(url, key, { auth: { persistSession: false } });
    const { data, error } = await db.rpc("unsubscribe", { p_token: token });
    return !error && data === true;
  } catch {
    return false;
  }
}

async function confirm(formData: FormData) {
  "use server";
  const token = String(formData.get("token") ?? "");
  const ok = await unsubscribe(token);
  redirect(`/unsubscribe?${ok ? "done=1" : "failed=1"}`);
}

export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<{ token?: string; done?: string; failed?: string }> }) {
  const { token = "", done, failed } = await searchParams;
  const title = done ? "You have been unsubscribed." : failed || !token ? "We could not find that subscription." : "Unsubscribe from the Centre's emails?";
  return (
    <>
      <Navbar />
      <main id="main" className="bg-paper">
        <div className="shell max-w-2xl py-16 sm:py-20">
          <h1 className="display text-[clamp(2rem,4vw,3rem)] text-ink">{title}</h1>
          <p className="mt-5 text-[1.1rem] text-stone">
            {done
              ? "You will no longer receive emails from the Centre. You can still follow our work on the website."
              : failed || !token
                ? <>The link may be incomplete. To be removed from our list, email <a className="font-semibold text-pine underline" href="mailto:tcoefs@unijos.edu.ng">tcoefs@unijos.edu.ng</a>.</>
                : "You will stop receiving news and event announcements from the TETFund Centre of Excellence in Food Security."}
          </p>
          {token && !done && !failed ? (
            <form action={confirm} className="mt-8">
              <input type="hidden" name="token" value={token} />
              <button type="submit" className="inline-flex h-12 items-center rounded-[3px] bg-forest px-7 font-semibold text-white">Unsubscribe</button>
            </form>
          ) : (
            <Link href="/events" className="mt-8 inline-flex h-12 items-center rounded-[3px] bg-forest px-7 font-semibold text-white">See our events</Link>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
