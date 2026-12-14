"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { MessageCircle, Send, X } from "lucide-react";
import { site } from "@/lib/site";
import { answer, QUICK_QUESTIONS, type AskLink, type IndexEntry } from "@/lib/ask/engine";

// "Ask TCoEFS": quick answers from the Centre's own information. The matching
// lives in lib/ask/engine.ts (tested in tests/ask.test.ts); this file is the
// chat window.

type Msg = { from: "you" | "bot"; text: string; links?: AskLink[] };

const CONTACT = { email: site.email, phone: site.phone, address: site.address.join(", ") };
let indexCache: IndexEntry[] | null = null;

export function AskWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([{ from: "bot", text: "Hello! Ask about study, courses, research, partnerships or how to reach us." }]);
  const [text, setText] = useState("");
  const [index, setIndex] = useState<IndexEntry[]>(indexCache ?? []);
  const listRef = useRef<HTMLDivElement>(null);

  // Keep the newest message in view. Scroll only the message list (and
  // return nothing: React treats a returned value as a clean-up function).
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [msgs, open]);
  useEffect(() => {
    if (!open || indexCache) return;
    fetch("/api/search-index")
      .then((r) => (r.ok ? r.json() : []))
      .then((d: IndexEntry[]) => {
        if (Array.isArray(d)) {
          indexCache = d;
          setIndex(d);
        }
      })
      .catch(() => {});
  }, [open]);
  if (pathname.startsWith("/admin") || pathname.startsWith("/login")) return null;

  const ask = (q: string) => {
    if (!q.trim()) return;
    let reply: Msg;
    try {
      reply = { from: "bot", ...answer(q, CONTACT, index) };
    } catch {
      reply = { from: "bot", text: `Sorry, something went wrong. Please email ${site.email}.`, links: [{ label: "Contact the Centre", href: "/contact" }] };
    }
    setMsgs((m) => [...m, { from: "you", text: q.trim() }, reply]);
    setText("");
  };

  return (
    <div className="fixed bottom-4 right-4 z-[70] sm:bottom-6 sm:right-6">
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-label="Ask TCoEFS"
            className="mb-3 flex h-[min(34rem,calc(100svh-7rem))] w-[min(23rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-[8px] bg-white shadow-[0_30px_80px_-20px_rgb(12_31_22_/_0.45)] ring-1 ring-black/5"
          >
            <div className="flex items-center justify-between bg-forest px-5 py-4 text-white">
              <div>
                <p className="font-display text-[1.05rem] font-bold">Ask TCoEFS</p>
                <p className="text-[0.8rem] text-white/70">Quick answers from the Centre</p>
              </div>
              <button onClick={() => setOpen(false)} aria-label="Close" className="grid size-9 place-items-center rounded-full hover:bg-white/10"><X className="size-4" /></button>
            </div>
            <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-mist p-4" aria-live="polite">
              {msgs.map((m, i) => (
                <div key={i} className={`flex ${m.from === "you" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] rounded-[8px] px-4 py-2.5 text-[0.925rem] leading-relaxed ${m.from === "you" ? "rounded-br-md bg-forest text-white" : "rounded-bl-md bg-white text-ink"}`}>
                    {m.text}
                    {m.links && (
                      <span className="mt-2 flex flex-wrap gap-1.5">
                        {m.links.map((l) =>
                          l.external ? (
                            <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer" className="rounded-full bg-lime px-3 py-1 text-[0.8rem] font-semibold text-ink">{l.label}</a>
                          ) : (
                            <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-full bg-lime px-3 py-1 text-[0.8rem] font-semibold text-ink">{l.label}</Link>
                          ),
                        )}
                      </span>
                    )}
                  </div>
                </div>
              ))}
              {msgs.length <= 1 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {QUICK_QUESTIONS.map((q) => (
                    <button key={q} onClick={() => ask(q)} className="rounded-full border border-forest/20 bg-white px-3 py-1.5 text-[0.82rem] font-medium text-ink hover:border-forest">{q}</button>
                  ))}
                </div>
              )}
            </div>
            <form onSubmit={(e) => (e.preventDefault(), ask(text))} className="flex items-center gap-2 border-t border-line p-3">
              <label className="sr-only" htmlFor="ask-input">Your question</label>
              <input id="ask-input" maxLength={300} autoComplete="off" value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a question" className="h-11 flex-1 rounded-full bg-mist px-4 text-[0.95rem] focus:outline-none focus:ring-2 focus:ring-pine/25" />
              <button type="submit" aria-label="Send" className="grid size-11 place-items-center rounded-full bg-forest text-white"><Send className="size-4" /></button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? "Close Ask TCoEFS" : "Ask TCoEFS a question"}
        className="ml-auto flex h-11 items-center gap-2 rounded-[6px] bg-forest px-3.5 text-[0.9375rem] font-semibold text-white shadow-[0_8px_20px_-10px_rgb(12_31_22_/_0.55)] ring-1 ring-white/10 transition-colors hover:bg-leaf sm:px-4"
      >
        {open ? <X className="size-[1.125rem]" /> : <MessageCircle className="size-[1.125rem] text-lime" />}
        <span className="hidden sm:inline">{open ? "Close" : "Ask us"}</span>
      </button>
    </div>
  );
}
