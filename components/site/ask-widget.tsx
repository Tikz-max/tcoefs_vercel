"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { MessageCircle, Send, X } from "lucide-react";
import { site } from "@/lib/site";

// "Ask TCoEFS": quick answers from the Centre's own information. It matches
// questions to written answers below (no AI service, nothing invented) and
// hands over to email or the contact form when it has no answer.

type Answer = { keys: string[]; text: string; links?: { label: string; href: string }[] };

const ANSWERS: Answer[] = [
  {
    keys: ["apply", "admission", "admissions", "postgraduate", "masters", "msc", "master", "study", "enrol", "enroll"],
    text: "Master's (MSc) programmes are running now. Admission is managed through the University of Jos postgraduate school, and the Centre can advise on programmes and eligibility.",
    links: [{ label: "Postgraduate study", href: "/programmes/postgraduate" }, { label: "Contact the Centre", href: "/contact" }],
  },
  {
    keys: ["phd", "doctorate", "doctoral"],
    text: "PhD programmes have been developed and will open for admission once accreditation is complete. Master's (MSc) programmes are running now.",
    links: [{ label: "Postgraduate study", href: "/programmes/postgraduate" }],
  },
  {
    keys: ["course", "short", "training", "workshop", "certificate", "post-harvest", "postharvest"],
    text: "The Centre runs hands-on short courses, such as post-harvest management of fresh produce, animal products processing and livestock breeding, plus capacity-building workshops.",
    links: [{ label: "Short courses", href: "/programmes/training-extension" }, { label: "Events", href: "/events" }],
  },
  {
    keys: ["partner", "partnership", "collaborate", "collaboration", "fund", "funding", "donor", "sponsor", "support"],
    text: "The Centre welcomes universities, development partners, government, industry and donors: joint research, training, demonstration projects, infrastructure and scholarships.",
    links: [{ label: "Partnerships", href: "/partnerships" }, { label: "Contact the Centre", href: "/contact" }],
  },
  {
    keys: ["publication", "publications", "paper", "papers", "journal", "doi", "research output", "cite"],
    text: "Publications by the Centre's scientists are listed with DOIs and ready-to-copy citations.",
    links: [{ label: "Publications", href: "/publications" }, { label: "Resources", href: "/resources" }],
  },
  {
    keys: ["research", "areas", "themes", "climate", "livestock", "crop", "seed", "economics"],
    text: "Research covers climate-smart agriculture, livestock production and genetics, crop and seed systems, agricultural economics, post-harvest systems and inclusive food systems.",
    links: [{ label: "Research areas", href: "/programmes/research-innovation" }],
  },
  {
    keys: ["sheep", "goat", "goats", "ruminant", "insemination", "embryo", "breeding", "genetics", "rsg", "uslge"],
    text: "With U.S. Livestock Genetics Export, Reproduction Specialty Group and the Plateau State Government, the Centre is preparing to improve local sheep and goat flocks through reproductive biotechnology, starting with training and animal selection.",
    links: [{ label: "Events and training", href: "/events" }],
  },
  {
    keys: ["staff", "team", "people", "director", "researcher", "scientist", "who"],
    text: "The Centre is led by Prof. Dauda B. Bawa (Director) with two Deputy Directors, a scientific team and administrative staff.",
    links: [{ label: "Our people", href: "/about/leadership" }],
  },
  {
    keys: ["where", "location", "address", "located", "visit", "directions", "campus"],
    text: `The Centre is at the ${site.address.join(", ")}.`,
    links: [{ label: "Contact and directions", href: "/contact" }],
  },
  {
    keys: ["contact", "email", "phone", "call", "reach", "number", "whatsapp"],
    text: `Email ${site.email} or call ${site.phone}. You can also use the enquiry form.`,
    links: [{ label: "Contact the Centre", href: "/contact" }],
  },
  {
    keys: ["event", "events", "webinar", "upcoming", "news", "newsletter"],
    text: "Past events, webinars and training are in the events archive; upcoming events and quarterly newsletters are on the newsletters page.",
    links: [{ label: "Events", href: "/events" }, { label: "Newsletters", href: "/news/newsletters-events" }],
  },
  {
    keys: ["video", "videos", "youtube", "film", "photo", "photos", "gallery", "pictures"],
    text: "See the Centre at work in photographs and films.",
    links: [{ label: "Photo gallery", href: "/gallery" }, { label: "Videos", href: "/videos" }],
  },
  {
    keys: ["farm", "greenhouse", "laboratory", "lab", "facilities", "poultry", "enterprise"],
    text: "The Centre has a research and demonstration farm of nearly five hectares, a greenhouse complex, laboratory space and a poultry enterprise.",
    links: [{ label: "Facilities", href: "/about/facilities" }, { label: "Enterprise", href: "/enterprise-demonstration" }],
  },
  {
    keys: ["tetfund", "funded", "about", "what is", "mandate", "mission"],
    text: "TCoEFS is a Centre of Excellence established at the University of Jos by the Tertiary Education Trust Fund (TETFund) to advance research, training and innovation in food security.",
    links: [{ label: "About the Centre", href: "/about" }],
  },
];

const QUICK = ["How do I apply?", "Is the PhD open?", "Short courses", "How can we partner?", "Contact details"];

type Msg = { from: "you" | "bot"; text: string; links?: Answer["links"] };

function answer(question: string): Msg {
  const q = ` ${question.toLowerCase().replace(/[^a-z0-9\s-]/g, " ")} `;
  let best: Answer | null = null;
  let bestScore = 0;
  for (const a of ANSWERS) {
    const score = a.keys.reduce((s, k) => s + (q.includes(` ${k} `) || (k.includes(" ") && q.includes(k)) ? (k.length > 4 ? 2 : 1) : 0), 0);
    if (score > bestScore) {
      best = a;
      bestScore = score;
    }
  }
  if (!best)
    return {
      from: "bot",
      text: `I don't have an answer to that yet. Please email ${site.email} or use the contact form, and the team will reply.`,
      links: [{ label: "Contact the Centre", href: "/contact" }],
    };
  return { from: "bot", text: best.text, links: best.links };
}

export function AskWidget() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([{ from: "bot", text: "Hello! Ask about study, courses, research, partnerships or how to reach us." }]);
  const [text, setText] = useState("");
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), [msgs]);
  if (pathname.startsWith("/admin") || pathname.startsWith("/login")) return null;

  const ask = (q: string) => {
    if (!q.trim()) return;
    setMsgs((m) => [...m, { from: "you", text: q.trim() }, answer(q)]);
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
            className="mb-3 flex h-[min(34rem,calc(100svh-7rem))] w-[min(23rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-[24px] bg-white shadow-[0_30px_80px_-20px_rgb(12_31_22_/_0.45)] ring-1 ring-black/5"
          >
            <div className="flex items-center justify-between bg-forest px-5 py-4 text-white">
              <div>
                <p className="font-display text-[1.05rem] font-bold">Ask TCoEFS</p>
                <p className="text-[0.8rem] text-white/70">Quick answers from the Centre</p>
              </div>
              <button onClick={() => setOpen(false)} aria-label="Close" className="grid size-9 place-items-center rounded-full hover:bg-white/10"><X className="size-4" /></button>
            </div>
            <div className="flex-1 space-y-3 overflow-y-auto bg-mist p-4" aria-live="polite">
              {msgs.map((m, i) => (
                <div key={i} className={`flex ${m.from === "you" ? "justify-end" : "justify-start"}`}>
                  <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-[0.925rem] leading-relaxed ${m.from === "you" ? "rounded-br-md bg-forest text-white" : "rounded-bl-md bg-white text-ink"}`}>
                    {m.text}
                    {m.links && (
                      <span className="mt-2 flex flex-wrap gap-1.5">
                        {m.links.map((l) => (
                          <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="rounded-full bg-lime px-3 py-1 text-[0.8rem] font-semibold text-ink">{l.label}</Link>
                        ))}
                      </span>
                    )}
                  </div>
                </div>
              ))}
              {msgs.length <= 1 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {QUICK.map((q) => (
                    <button key={q} onClick={() => ask(q)} className="rounded-full border border-forest/20 bg-white px-3 py-1.5 text-[0.82rem] font-medium text-ink hover:border-forest">{q}</button>
                  ))}
                </div>
              )}
              <div ref={endRef} />
            </div>
            <form onSubmit={(e) => (e.preventDefault(), ask(text))} className="flex items-center gap-2 border-t border-line p-3">
              <label className="sr-only" htmlFor="ask-input">Your question</label>
              <input id="ask-input" value={text} onChange={(e) => setText(e.target.value)} placeholder="Type a question" className="h-11 flex-1 rounded-full bg-mist px-4 text-[0.95rem] focus:outline-none focus:ring-2 focus:ring-pine/25" />
              <button type="submit" aria-label="Send" className="grid size-11 place-items-center rounded-full bg-forest text-white"><Send className="size-4" /></button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? "Close Ask TCoEFS" : "Ask TCoEFS a question"}
        className="ml-auto flex h-14 items-center gap-2 rounded-full bg-forest pl-4 pr-5 font-semibold text-white shadow-[0_16px_40px_-12px_rgb(12_31_22_/_0.6)] transition-transform hover:-translate-y-0.5"
      >
        {open ? <X className="size-5" /> : <MessageCircle className="size-5 text-lime" />}
        <span className="hidden sm:inline">{open ? "Close" : "Ask us"}</span>
      </button>
    </div>
  );
}
