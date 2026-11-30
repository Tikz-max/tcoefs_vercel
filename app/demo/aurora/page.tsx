"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight, Menu } from "lucide-react";
import { CountUp, FadeUp, Kinetic, LogoMarquee, Rail } from "../kit";
import { director, nav, programmes, proof } from "../content";
import { fieldNotes } from "@/lib/content/field";

const display = { fontFamily: '"Space Grotesk Variable", "Space Grotesk", system-ui, sans-serif' };

function Aurora({ className = "" }: { className?: string }) {
  // Radial glows moved with transform only (cheap on low-end phones).
  return (
    <div aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <div className="absolute -left-1/4 -top-1/3 h-[80%] w-[70%] animate-[drift_18s_ease-in-out_infinite_alternate] rounded-full bg-[radial-gradient(closest-side,rgba(15,159,110,0.55),transparent)] motion-reduce:animate-none" />
      <div className="absolute -right-1/4 top-0 h-[70%] w-[60%] animate-[drift_22s_ease-in-out_infinite_alternate-reverse] rounded-full bg-[radial-gradient(closest-side,rgba(182,242,58,0.28),transparent)] motion-reduce:animate-none" />
      <div className="absolute bottom-[-30%] left-1/4 h-[70%] w-[60%] animate-[drift_26s_ease-in-out_infinite_alternate] rounded-full bg-[radial-gradient(closest-side,rgba(8,145,178,0.3),transparent)] motion-reduce:animate-none" />
      <style>{`@keyframes drift{from{transform:translate3d(0,0,0) scale(1)}to{transform:translate3d(6%,8%,0) scale(1.15)}}`}</style>
    </div>
  );
}

function Header() {
  return (
    <div className="absolute inset-x-0 top-4 z-30 px-4">
      <header className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 rounded-full border border-white/12 bg-white/[0.06] pl-3 pr-2 text-white backdrop-blur-xl">
        <Link href="/demo/aurora" className="flex items-center gap-2.5">
          <span className="grid size-10 place-items-center rounded-full bg-white p-1">
            <Image src="/brand/tcoefs-logo.png" alt="" width={104} height={90} className="h-auto w-full" />
          </span>
          <span style={display} className="text-[1.0625rem] font-bold tracking-tight">TCoEFS</span>
        </Link>
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary">
          {nav.map((n, i) => (
            <a key={n} href="#" className={`rounded-full px-3.5 py-2 text-[0.9rem] ${i === 0 ? "bg-white/10" : "text-white/80 hover:text-white"}`}>
              {n}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <a href="#" className="hidden h-11 items-center gap-1.5 rounded-full bg-[#b6f23a] px-5 text-[0.9rem] font-semibold text-[#06210f] sm:inline-flex">
            Partner with us <ArrowUpRight className="size-4" />
          </a>
          <button type="button" aria-label="Menu" className="grid size-11 place-items-center rounded-full border border-white/15 lg:hidden">
            <Menu className="size-5" />
          </button>
        </div>
      </header>
    </div>
  );
}

export default function AuroraDemo() {
  const latest = fieldNotes[0];
  return (
    <main className="bg-[#f4f8f5] text-[#0b2017]">
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-[#03120c] pb-24 pt-40 text-white sm:pt-44 lg:pb-32">
        <Aurora />
        <Header />
        <div className="relative z-10 mx-auto max-w-6xl px-5 text-center">
          <motion.a
            href="#"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex max-w-full items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.06] py-1.5 pl-2 pr-4 text-[0.875rem] text-white/85 backdrop-blur-md"
          >
            <span className="rounded-full bg-[#b6f23a] px-2 py-0.5 text-[0.75rem] font-semibold text-[#06210f]">{latest.date}</span>
            <span className="truncate">{latest.title}</span>
          </motion.a>
          <Kinetic
            text="Research that puts *food on Nigeria's table*"
            accent="bg-gradient-to-r from-[#b6f23a] via-[#4ade80] to-[#22d3ee] bg-clip-text text-transparent"
            className="mx-auto mt-8 max-w-5xl text-[clamp(2.6rem,6.6vw,6rem)] font-bold leading-[0.98] tracking-[-0.045em]"
          />
          <FadeUp delay={0.5}>
            <p className="mx-auto mt-7 max-w-2xl text-[1.125rem] leading-relaxed text-white/75">
              The TETFund Centre of Excellence in Food Security at the University of Jos runs a research
              farm, a livestock genetics programme, postgraduate degrees and practical courses.
            </p>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <a href="#" className="inline-flex h-12 items-center rounded-full bg-[#b6f23a] px-7 font-semibold text-[#06210f]">Explore our work</a>
              <a href="#" className="inline-flex h-12 items-center rounded-full border border-white/25 px-7 font-semibold text-white hover:bg-white/10">Study with us</a>
            </div>
          </FadeUp>
        </div>

        {/* Floating photo cards (wide screens) */}
        {[
          { n: fieldNotes[2], cls: "left-[2%] top-[58%] -rotate-[5deg]", d: 0.9 },
          { n: fieldNotes[3], cls: "right-[2%] top-[54%] rotate-[4deg]", d: 1.05 },
        ].map(({ n, cls, d }) => (
          <motion.figure
            key={n.title}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: d, ease: [0.22, 1, 0.36, 1] }}
            className={`absolute hidden w-56 rounded-3xl border border-white/12 bg-white/[0.07] p-3 backdrop-blur-xl min-[1600px]:block ${cls}`}
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl">
              <Image src={n.image} alt={n.alt} fill sizes="256px" className="object-cover" />
            </div>
            <figcaption className="px-1 pb-1 pt-3 text-left">
              <span style={display} className="block text-[0.95rem] font-bold leading-snug">{n.title}</span>
              <span className="mt-1 block text-[0.8rem] text-white/60">{n.date}</span>
            </figcaption>
          </motion.figure>
        ))}
      </section>

      {/* Proof: bento */}
      <section className="mx-auto -mt-16 max-w-6xl px-5 lg:-mt-20">
        <div className="relative z-10 grid gap-4 md:grid-cols-4 md:grid-rows-[15rem_15rem]">
          <FadeUp className="md:col-span-2 md:row-span-2">
            <div className="group relative h-72 overflow-hidden rounded-[28px] md:h-full">
              <Image src="/field/planting-2026-team.webp" alt="The planting team at work on the research farm" fill sizes="(min-width:768px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#03120c]/85 via-[#03120c]/10 to-transparent" />
              <div className="absolute inset-x-6 bottom-6 text-white">
                <p className="text-[0.85rem] text-[#b6f23a]">26 May 2026</p>
                <p style={display} className="mt-1 text-[1.75rem] font-bold leading-tight tracking-tight">The 2026 season goes in, from certified seed</p>
              </div>
            </div>
          </FadeUp>
          <FadeUp delay={0.08}>
            <div className="flex h-full min-h-[15rem] flex-col justify-between rounded-[28px] bg-gradient-to-br from-[#b6f23a] to-[#4ade80] p-6 text-[#06210f]">
              <p className="text-[0.8rem] font-semibold uppercase tracking-[0.14em]">December 2025</p>
              <div>
                <CountUp to={proof[0].value} className="block text-[3.5rem] font-bold leading-none tracking-[-0.04em]" />
                <p className="mt-2 text-[0.95rem] font-medium">{proof[0].label}</p>
              </div>
            </div>
          </FadeUp>
          <FadeUp delay={0.16}>
            <div className="relative h-full min-h-[15rem] overflow-hidden rounded-[28px]">
              <Image src="/field/sheep-weighing.webp" alt="A ewe being weighed during selection" fill sizes="25vw" className="object-cover" />
            </div>
          </FadeUp>
          <FadeUp delay={0.24} className="md:col-span-2">
            <div className="flex h-full min-h-[15rem] flex-col justify-between rounded-[28px] bg-[#0a2118] p-7 text-white">
              <p className="text-[0.8rem] font-semibold uppercase tracking-[0.14em] text-[#b6f23a]">Small ruminant programme</p>
              <div className="grid grid-cols-2 gap-6">
                {proof.slice(2).map((p) => (
                  <div key={p.label}>
                    <CountUp to={p.value} suffix={p.suffix} className="block text-[2.4rem] font-bold leading-none tracking-[-0.03em]" />
                    <p className="mt-2 text-[0.9rem] text-white/70">{p.label}. {p.note}.</p>
                  </div>
                ))}
              </div>
            </div>
          </FadeUp>
        </div>
      </section>

      {/* Programmes */}
      <section className="mx-auto max-w-6xl px-5 py-24 lg:py-32">
        <FadeUp>
          <h2 style={display} className="max-w-3xl text-[clamp(2.1rem,4.4vw,3.6rem)] font-bold leading-[1.02] tracking-[-0.04em]">
            Three ways into the work
          </h2>
        </FadeUp>
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {programmes.map((p, i) => (
            <FadeUp key={p.title} delay={i * 0.08}>
              <Link href={p.href} className="group block overflow-hidden rounded-[28px] border border-black/[0.06] bg-white">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <Image src={p.image} alt="" fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.05]" />
                </div>
                <div className="p-6">
                  <h3 style={display} className="flex items-center justify-between text-[1.4rem] font-bold tracking-tight">
                    {p.title}
                    <span className="grid size-10 place-items-center rounded-full bg-[#f4f8f5] transition-colors group-hover:bg-[#b6f23a]">
                      <ArrowUpRight className="size-5" />
                    </span>
                  </h3>
                  <p className="mt-2 text-[0.975rem] leading-relaxed text-[#3a5748]">{p.text}</p>
                </div>
              </Link>
            </FadeUp>
          ))}
        </div>
      </section>

      {/* Field notes rail on dark aurora */}
      <section className="relative isolate overflow-hidden bg-[#03120c] py-24 text-white lg:py-28">
        <Aurora className="opacity-60" />
        <div className="relative mx-auto max-w-6xl px-5">
          <h2 style={display} className="text-[clamp(2.1rem,4.4vw,3.6rem)] font-bold leading-[1.02] tracking-[-0.04em]">From the field</h2>
          <div className="mt-2">
            <Rail label="stories" tone="dark">
              {fieldNotes.map((n) => (
                <article key={n.title} className="group relative h-[26rem] w-[19rem] shrink-0 snap-start overflow-hidden rounded-[28px] sm:w-[22rem]">
                  <Image src={n.image} alt={n.alt} fill sizes="352px" className="object-cover transition-transform duration-700 group-hover:scale-[1.05]" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                  <div className="absolute inset-x-5 bottom-5">
                    <span className="rounded-full bg-white/15 px-2.5 py-1 text-[0.75rem] backdrop-blur">{n.date}</span>
                    <h3 style={display} className="mt-3 text-[1.25rem] font-bold leading-snug">{n.title}</h3>
                    <p className="mt-1.5 line-clamp-2 text-[0.875rem] text-white/75">{n.body}</p>
                  </div>
                </article>
              ))}
            </Rail>
          </div>
        </div>
      </section>

      {/* Director */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-24 md:grid-cols-12 lg:py-32">
        <FadeUp className="md:col-span-5">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[28px]">
            <Image src={director.image} alt={director.name} fill sizes="40vw" className="object-cover" />
          </div>
        </FadeUp>
        <FadeUp delay={0.1} className="md:col-span-6 md:col-start-7">
          <p className="text-[0.8rem] font-semibold uppercase tracking-[0.14em] text-[#0a7a46]">Leadership</p>
          <h2 style={display} className="mt-4 text-[clamp(2rem,4vw,3.25rem)] font-bold leading-[1.02] tracking-[-0.04em]">{director.name}</h2>
          <p className="mt-2 text-[1.05rem] font-medium text-[#0a7a46]">{director.role}</p>
          <p className="mt-6 text-[1.075rem] leading-relaxed text-[#3a5748]">{director.summary}</p>
          <a href="#" className="mt-8 inline-flex h-12 items-center rounded-full bg-[#0b2017] px-7 font-semibold text-white">Meet the team</a>
        </FadeUp>
      </section>

      {/* Partners */}
      <section className="pb-24">
        <p className="mb-8 text-center text-[0.95rem] text-[#3a5748]">Funded by TETFund, working with</p>
        <LogoMarquee />
      </section>

      {/* Footer */}
      <footer className="relative isolate overflow-hidden bg-[#03120c] pt-24 text-white">
        <Aurora className="opacity-70" />
        <div className="relative mx-auto grid max-w-6xl gap-12 px-5 md:grid-cols-12">
          <div className="md:col-span-7">
            <h2 style={display} className="text-[clamp(2.2rem,5vw,4rem)] font-bold leading-[0.98] tracking-[-0.045em]">
              Build a <span className="bg-gradient-to-r from-[#b6f23a] to-[#22d3ee] bg-clip-text text-transparent">food-secure</span> Plateau with us.
            </h2>
            <a href="#" className="mt-8 inline-flex h-12 items-center gap-1.5 rounded-full bg-[#b6f23a] px-7 font-semibold text-[#06210f]">Partner with the Centre <ArrowUpRight className="size-4" /></a>
          </div>
          <div className="grid grid-cols-2 gap-8 text-[0.95rem] md:col-span-5">
            {[["About", ["The Centre", "Our people", "Facilities"]], ["Study", ["Postgraduate", "Short courses", "Capacity building"]]].map(([h, items]) => (
              <div key={h as string}>
                <p className="text-[0.8rem] uppercase tracking-[0.14em] text-white/50">{h as string}</p>
                <ul className="mt-4 space-y-2.5">{(items as string[]).map((x) => <li key={x}><a href="#" className="text-white/85 hover:text-[#b6f23a]">{x}</a></li>)}</ul>
              </div>
            ))}
          </div>
        </div>
        <div style={display} aria-hidden="true" className="pointer-events-none relative mt-16 select-none text-center text-[22vw] font-bold leading-[0.8] tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.18)]">
          TCoEFS
        </div>
      </footer>
    </main>
  );
}
