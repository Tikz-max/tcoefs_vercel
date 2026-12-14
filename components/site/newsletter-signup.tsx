"use client";

import { useState } from "react";
import { ArrowRight, Check, Loader2 } from "lucide-react";

/** Email sign-up for the Centre's newsletter and event announcements. */
export function NewsletterSignup({ source = "footer", tone = "dark" }: { source?: string; tone?: "dark" | "light" }) {
  const [email, setEmail] = useState("");
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");
  const dark = tone === "dark";

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setState("sending");
    try {
      const res = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, website, source }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) throw new Error(data.error || "Something went wrong. Please try again.");
      setState("done");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong. Please try again.");
      setState("error");
    }
  };

  if (state === "done")
    return (
      <p role="status" className={`flex items-center gap-3 text-[1rem] font-medium ${dark ? "text-lime" : "text-pine"}`}>
        <span className={`grid size-9 place-items-center rounded-full ${dark ? "bg-lime text-ink" : "bg-pine text-white"}`}><Check className="size-5" /></span>
        Thank you. You will hear from us about news and upcoming events.
      </p>
    );

  return (
    <form onSubmit={submit} className="w-full">
      <div className={`flex w-full items-center gap-2 rounded-[6px] p-1.5 ${dark ? "bg-white/10 ring-1 ring-white/20 focus-within:ring-lime" : "bg-white ring-1 ring-ink/15 focus-within:ring-pine"}`}>
        <label htmlFor={`nl-${source}`} className="sr-only">Email address</label>
        <input
          id={`nl-${source}`}
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            if (state === "error") setState("idle");
          }}
          placeholder="Your email address"
          className={`min-w-0 flex-1 bg-transparent px-4 text-[1rem] outline-none ${dark ? "text-white placeholder:text-white/50" : "text-ink placeholder:text-stone"}`}
        />
        <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" value={website} onChange={(e) => setWebsite(e.target.value)} className="absolute -left-[9999px] h-0 w-0 opacity-0" />
        <button type="submit" disabled={state === "sending"} className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-[4px] px-6 font-semibold transition-colors disabled:opacity-60 ${dark ? "bg-white text-leaf hover:bg-mist" : "bg-leaf text-white hover:bg-forest"}`}>
          {state === "sending" ? <Loader2 className="size-4 animate-spin" /> : <>Subscribe <ArrowRight className="size-4" /></>}
        </button>
      </div>
      {state === "error" ? (
        <p role="alert" className={`mt-2 px-4 text-[0.9rem] ${dark ? "text-[#ffb4a8]" : "text-red-700"}`}>{error}</p>
      ) : (
        <p className={`mt-2 px-4 text-[0.82rem] ${dark ? "text-white/55" : "text-stone"}`}>News and event announcements, a few times a year. Unsubscribe at any time.</p>
      )}
    </form>
  );
}
