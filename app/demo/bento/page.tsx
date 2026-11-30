"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, Menu, Play } from "lucide-react";
import { CountUp, FadeUp, Kinetic, partners } from "../kit";
import { director, nav, programmes, proof } from "../content";
import { fieldNotes } from "@/lib/content/field";
import { scientificTeam } from "@/lib/data/leadership";

const display = { fontFamily: '"Space Grotesk Variable", "Space Grotesk", system-ui, sans-serif' };
const tile = "rounded-[24px] bg-white border border-black/[0.05] overflow-hidden";

function Programmes() {
  const [active, setActive] = useState(0);
  const p = programmes[active];
  return (
    <div className={`${tile} grid lg:grid-cols-2`}>
      <div className="flex flex-col p-7 sm:p-10">
        <h2 style={display} className="text-[clamp(2rem,3.6vw,3rem)] font-bold leading-[1] tracking-[-0.04em]">What we do</h2>
        <div role="tablist" aria-label="Programmes" className="mt-8 flex flex-col gap-2">
          {programmes.map((q, n) => (
            <button
              key={q.title}
              role="tab"
              aria-selected={n === active}
              onClick={() => setActive(n)}
              onMouseEnter={() => setActive(n)}
              className={`rounded-2xl px-5 py-4 text-left transition-colors ${n === active ? "bg-[#0b2a1c] text-white" : "bg-[#f3f5f1] hover:bg-[#e8ece5]"}`}
            >
              <span style={display} className="block text-[1.25rem] font-bold tracking-tight">{q.title}</span>
              <AnimatePresence initial={false}>
                {n === active && (
                  <motion.span initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="block overflow-hidden text-[0.95rem] leading-relaxed text-white/75">
                    <span className="block pt-1.5">{q.text}</span>
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          ))}
        </div>
        <Link href={p.href} className="mt-6 inline-flex items-center gap-1.5 self-start text-[0.95rem] font-semibold text-[#0a7a46]">
          Learn about {p.title.toLowerCase()} <ArrowUpRight className="size-4" />
        </Link>
      </div>
      <div className="relative min-h-[18rem] lg:min-h-full">
        <AnimatePresence mode="popLayout">
          <motion.div key={p.image} initial={{ opacity: 0, scale: 1.04 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }} className="absolute inset-0">
            <Image src={p.image} alt="" fill sizes="(min-width:1024px) 45vw, 100vw" className="object-cover" />
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function BentoDemo() {
  const team = scientificTeam.filter((t) => t.image).slice(0, 12);
  return (
    <main className="min-h-screen bg-[#eef1ec] pb-28 text-[#0b2017]">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#eef1ec]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/demo/bento" className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-2xl bg-white p-1.5 shadow-sm">
              <Image src="/brand/tcoefs-logo.png" alt="" width={104} height={90} className="h-auto w-full" />
            </span>
            <span style={display} className="text-[1.0625rem] font-bold tracking-tight">TCoEFS</span>
          </Link>
          <nav className="hidden items-center gap-1 rounded-full bg-white p-1 shadow-sm lg:flex" aria-label="Primary">
            {nav.map((n, i) => (
              <a key={n} href="#" className={`rounded-full px-4 py-2 text-[0.9rem] font-medium ${i === 0 ? "bg-[#0b2a1c] text-white" : "hover:bg-[#f3f5f1]"}`}>{n}</a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <a href="#" className="hidden h-11 items-center rounded-full bg-[#b6f23a] px-5 text-[0.9rem] font-semibold text-[#06210f] sm:inline-flex">Partner with us</a>
            <button type="button" aria-label="Menu" className="grid size-11 place-items-center rounded-full bg-white shadow-sm lg:hidden"><Menu className="size-5" /></button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-4 px-4 sm:px-6">
        {/* Hero bento */}
        <section className="grid gap-4 lg:grid-cols-12 lg:grid-rows-[minmax(13rem,auto)_minmax(13rem,auto)]">
          <div className={`${tile} flex flex-col justify-between p-7 sm:p-10 lg:col-span-7 lg:row-span-2`}>
            <p className="text-[0.95rem] font-medium text-[#0a7a46]">TETFund Centre of Excellence in Food Security, University of Jos</p>
            <div>
              <Kinetic text="Research, training and enterprise for a *food-secure* Nigeria" accent="text-[#0a7a46]" className="mt-10 text-[clamp(2.5rem,5.4vw,4.75rem)] font-bold leading-[0.98] tracking-[-0.045em]" />
              <p className="mt-6 max-w-xl text-[1.0625rem] leading-relaxed text-black/60">
                A research farm, a livestock genetics programme, postgraduate degrees and hands-on courses on the Jos Plateau.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#" className="inline-flex h-12 items-center rounded-full bg-[#0b2a1c] px-7 font-semibold text-white">Explore our work</a>
                <a href="#" className="inline-flex h-12 items-center rounded-full bg-[#f3f5f1] px-7 font-semibold">Study with us</a>
              </div>
            </div>
          </div>
          <div className="group relative min-h-[16rem] overflow-hidden rounded-[24px] lg:col-span-5">
            <Image src="/field/planting-2026-team.webp" alt="The planting team on the research farm" fill priority sizes="(min-width:1024px) 40vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
            <span className="absolute bottom-4 left-4 rounded-full bg-white/90 px-3 py-1.5 text-[0.8rem] font-medium backdrop-blur">Planting day, 26 May 2026</span>
          </div>
          <div className="flex flex-col justify-between rounded-[24px] bg-[#0b2a1c] p-6 text-white lg:col-span-2">
            <p className="text-[0.85rem] text-white/60">Dec 2025</p>
            <div>
              <CountUp to={1550} className="block text-[2.6rem] font-bold leading-none tracking-[-0.04em] text-[#b6f23a]" />
              <p className="mt-2 text-[0.9rem] text-white/80">broilers reared and sold out</p>
            </div>
          </div>
          <div className="relative min-h-[13rem] overflow-hidden rounded-[24px] lg:col-span-3">
            <Image src="/field/sheep-flock.webp" alt="Ewes selected for breed improvement" fill sizes="25vw" className="object-cover" />
            <span className="absolute bottom-4 left-4 rounded-full bg-white/90 px-3 py-1.5 text-[0.8rem] font-medium">4 breeds selected, Oct 2026</span>
          </div>
        </section>

        {/* Figures strip */}
        <section className="grid gap-4 sm:grid-cols-3">
          {proof.slice(1).map((p, n) => (
            <FadeUp key={p.label} delay={n * 0.06} className={`${tile} p-6`}>
              <CountUp to={p.value} suffix={p.suffix} className="block text-[2.4rem] font-bold leading-none tracking-[-0.04em]" />
              <p className="mt-3 text-[0.975rem] font-semibold">{p.label}</p>
              <p className="mt-1 text-[0.875rem] text-black/50">{p.note}</p>
            </FadeUp>
          ))}
        </section>

        <FadeUp><Programmes /></FadeUp>

        {/* News bento */}
        <section className="grid gap-4 lg:grid-cols-3">
          <FadeUp className="lg:col-span-2 lg:row-span-2">
            <article className="group relative h-full min-h-[24rem] overflow-hidden rounded-[24px] text-white">
              <Image src={fieldNotes[0].image} alt={fieldNotes[0].alt} fill sizes="(min-width:1024px) 60vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/10 to-transparent" />
              <div className="absolute inset-x-7 bottom-7 max-w-xl">
                <span className="rounded-full bg-[#b6f23a] px-3 py-1 text-[0.8rem] font-semibold text-[#06210f]">{fieldNotes[0].date}</span>
                <h3 style={display} className="mt-4 text-[clamp(1.75rem,3vw,2.5rem)] font-bold leading-[1.04] tracking-[-0.03em]">{fieldNotes[0].title}</h3>
                <p className="mt-2 text-[1rem] text-white/80">{fieldNotes[0].body}</p>
              </div>
            </article>
          </FadeUp>
          {fieldNotes.slice(1, 3).map((n, k) => (
            <FadeUp key={n.title} delay={k * 0.08}>
              <article className={`${tile} group h-full`}>
                <div className="relative aspect-[16/9] overflow-hidden">
                  <Image src={n.image} alt={n.alt} fill sizes="33vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.05]" />
                </div>
                <div className="p-6">
                  <p className="text-[0.85rem] font-medium text-[#0a7a46]">{n.date}</p>
                  <h3 style={display} className="mt-1.5 text-[1.25rem] font-bold leading-snug tracking-tight">{n.title}</h3>
                </div>
              </article>
            </FadeUp>
          ))}
        </section>

        {/* People + film */}
        <section className="grid gap-4 lg:grid-cols-12">
          <FadeUp className="lg:col-span-8">
            <div className={`${tile} h-full p-7 sm:p-10`}>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <h2 style={display} className="text-[clamp(2rem,3.6vw,3rem)] font-bold leading-[1] tracking-[-0.04em]">Our people</h2>
                <a href="#" className="inline-flex items-center gap-1.5 text-[0.95rem] font-semibold text-[#0a7a46]">Meet the team <ArrowUpRight className="size-4" /></a>
              </div>
              <div className="mt-8 grid grid-cols-4 gap-3 sm:grid-cols-6">
                {team.map((t) => (
                  <div key={t.slug} className="group relative aspect-square overflow-hidden rounded-2xl bg-[#f3f5f1]" title={t.name}>
                    <Image src={t.image!} alt={t.name} fill sizes="120px" className="object-cover grayscale transition duration-500 group-hover:scale-105 group-hover:grayscale-0" style={{ objectPosition: t.imagePosition ?? "center top" }} />
                  </div>
                ))}
              </div>
              <div className="mt-8 flex items-center gap-4 border-t border-black/5 pt-6">
                <div className="relative size-14 shrink-0 overflow-hidden rounded-full"><Image src={director.image} alt="" fill sizes="56px" className="object-cover" /></div>
                <p className="text-[0.95rem] text-black/65"><span className="font-semibold text-[#0b2017]">{director.name}</span>, Director. {director.summary}</p>
              </div>
            </div>
          </FadeUp>
          <FadeUp delay={0.08} className="lg:col-span-4">
            <a href="#" className="group relative flex h-full min-h-[20rem] items-end overflow-hidden rounded-[24px] bg-[#0b2a1c] p-7 text-white">
              <Image src="/field/lai-demo.webp" alt="" fill sizes="33vw" className="object-cover opacity-60 transition-transform duration-700 group-hover:scale-105" />
              <span className="absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-[#b6f23a] text-[#06210f] transition-transform group-hover:scale-110"><Play className="ml-0.5 size-6" /></span>
              <span className="relative">
                <span style={display} className="block text-[1.5rem] font-bold leading-tight tracking-tight">See the Centre at work</span>
                <span className="mt-1 block text-[0.9rem] text-white/75">Films on our YouTube channel</span>
              </span>
            </a>
          </FadeUp>
        </section>

        {/* Partners */}
        <section className={`${tile} p-7 sm:p-10`}>
          <p className="text-[0.95rem] text-black/55">Funded by TETFund. Working with</p>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {partners.slice(0, 10).map((p) => (
              <div key={p.alt} className="flex h-20 items-center justify-center rounded-2xl bg-[#f6f8f4] px-5">
                <Image src={p.src} alt={p.alt} width={140} height={48} className="max-h-10 w-auto object-contain" />
              </div>
            ))}
          </div>
        </section>

        {/* Closing */}
        <section className="relative overflow-hidden rounded-[24px] bg-[#0b2a1c] p-8 text-white sm:p-12">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <h2 style={display} className="max-w-3xl text-[clamp(2.25rem,4.6vw,4rem)] font-bold leading-[0.98] tracking-[-0.045em]">
              Partner with a Centre that shows its <span className="text-[#b6f23a]">results</span>.
            </h2>
            <a href="#" className="inline-flex h-14 items-center gap-2 self-start rounded-full bg-[#b6f23a] px-8 font-semibold text-[#06210f]">Start a conversation <ArrowUpRight className="size-5" /></a>
          </div>
        </section>
      </div>
    </main>
  );
}
