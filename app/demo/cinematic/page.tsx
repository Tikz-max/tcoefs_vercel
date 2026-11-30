"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform, type MotionValue } from "motion/react";
import { ArrowDown, ArrowUpRight, Menu } from "lucide-react";
import { CountUp, FadeUp, Kinetic, LogoMarquee } from "../kit";
import { nav, programmes, proof } from "../content";
import { farmStory } from "@/lib/content/field";

const display = { fontFamily: '"Space Grotesk Variable", "Space Grotesk", system-ui, sans-serif' };

const slides = [
  { src: "/field/planting-2026-team.webp", alt: "The planting team on the research farm", caption: "Research farm, planting day, May 2026" },
  { src: "/field/pen-goats.webp", alt: "Goats and sheep in the programme pen", caption: "Small ruminant programme, November 2026" },
  { src: "/field/postharvest-certificates.webp", alt: "Course participants with certificates", caption: "Post-harvest short course, March 2026" },
];

function Header() {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const on = () => setSolid(window.scrollY > window.innerHeight * 0.8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${solid ? "bg-white/95 text-[#0c1f16] shadow-[0_1px_0_rgba(0,0,0,0.08)] backdrop-blur" : "text-white"}`}>
      <div className="mx-auto flex h-20 max-w-[90rem] items-center justify-between px-5 sm:px-10">
        <Link href="/demo/cinematic" className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-full bg-white p-1">
            <Image src="/brand/tcoefs-logo.png" alt="" width={104} height={90} className="h-auto w-full" />
          </span>
          <span style={display} className="text-[1.0625rem] font-bold leading-tight tracking-tight">
            TCoEFS
            <span className="block text-[0.72rem] font-medium opacity-70">University of Jos</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-7 text-[0.95rem] font-medium lg:flex" aria-label="Primary">
          {nav.map((n) => <a key={n} href="#" className="opacity-85 hover:opacity-100">{n}</a>)}
        </nav>
        <div className="flex items-center gap-3">
          <a href="#" className={`hidden h-11 items-center rounded-full px-5 text-[0.9rem] font-semibold sm:inline-flex ${solid ? "bg-[#0a7a46] text-white" : "bg-white text-[#0c1f16]"}`}>Partner with us</a>
          <button type="button" aria-label="Menu" className="grid size-11 place-items-center rounded-full border border-current/30 lg:hidden"><Menu className="size-5" /></button>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((v) => (v + 1) % slides.length), 7000);
    return () => clearInterval(t);
  }, []);
  return (
    <section className="relative h-[100svh] min-h-[38rem] overflow-hidden bg-black text-white">
      {slides.map((s, n) => (
        <div key={s.src} className={`absolute inset-0 transition-opacity duration-[1400ms] ${n === i ? "opacity-100" : "opacity-0"}`}>
          <Image src={s.src} alt={n === i ? s.alt : ""} fill priority={n === 0} sizes="100vw" className={`object-cover ${n === i ? "animate-[kb_9s_ease-out_forwards]" : ""} motion-reduce:animate-none`} />
        </div>
      ))}
      <style>{`@keyframes kb{from{transform:scale(1.12)}to{transform:scale(1)}}`}</style>
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/30" />
      <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/55 to-transparent" />
      <div className="relative z-10 mx-auto flex h-full max-w-[90rem] flex-col justify-end px-5 pb-16 sm:px-10 sm:pb-20">
        <p className="text-[0.95rem] font-medium text-[#c8f56a]">TETFund Centre of Excellence in Food Security</p>
        <Kinetic
          text="Where Nigeria's next harvest is researched"
          className="mt-4 max-w-5xl text-[clamp(2.75rem,7.4vw,7.25rem)] font-bold leading-[0.95] tracking-[-0.045em]"
        />
        <div className="mt-10 flex flex-wrap items-end justify-between gap-6 border-t border-white/25 pt-6">
          <p className="max-w-xl text-[1.0625rem] leading-relaxed text-white/80">
            Research, training and enterprise on the Jos Plateau, from seed and soil to sheep, goats and the market.
          </p>
          <div className="flex items-center gap-6 text-[0.875rem] text-white/75">
            <span aria-live="polite">{slides[i].caption}</span>
            <span className="flex gap-1.5">
              {slides.map((s, n) => (
                <button key={s.src} type="button" aria-label={`Photograph ${n + 1}`} onClick={() => setI(n)} className="grid h-8 w-8 place-items-center">
                  <span className={`h-[3px] w-full rounded-full ${n === i ? "bg-white" : "bg-white/35"}`} />
                </button>
              ))}
            </span>
            <ArrowDown className="hidden size-5 animate-bounce sm:block motion-reduce:animate-none" />
          </div>
        </div>
      </div>
    </section>
  );
}

function Word({ word, range, progress }: { word: string; range: [number, number]; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  return <motion.span style={{ opacity }} className="mr-[0.25em] inline-block">{word}</motion.span>;
}

/** A statement whose words darken as it scrolls through the screen. */
function Statement() {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.4"] });
  const text = "In little more than a year the Centre turned idle land into a working farm, sold its first 1,550 broilers, put the money back into crops, and began breeding better sheep and goats for Plateau's farmers.";
  const words = text.split(" ");
  return (
    <section className="mx-auto max-w-[90rem] px-5 py-28 sm:px-10 lg:py-40">
      <p ref={ref} style={display} className="max-w-6xl text-[clamp(1.75rem,3.6vw,3.35rem)] font-semibold leading-[1.15] tracking-[-0.03em] text-[#0c1f16]">
        {words.map((w, k) => (
          <Word key={k} word={w} progress={scrollYProgress} range={[k / words.length, (k + 1) / words.length]} />
        ))}
      </p>
    </section>
  );
}

/** The farm story, scrolled sideways while the page scrolls down (large screens). */
function Chapters() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const x = useTransform(scrollYProgress, [0, 1], ["0%", `-${(farmStory.length - 1) * 100 / farmStory.length}%`]);
  return (
    <>
      <section ref={ref} className="relative hidden bg-[#0c1f16] lg:block" style={{ height: `${farmStory.length * 90}vh` }}>
        <div className="sticky top-0 flex h-screen items-center overflow-hidden">
          <motion.div style={{ x, width: `${farmStory.length * 100}vw` }} className="flex h-full">
            {farmStory.map((s, n) => (
              <div key={s.when} className="relative h-full w-screen">
                <Image src={s.image} alt={s.alt} fill sizes="100vw" className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/35 to-transparent" />
                <div className="absolute bottom-20 left-10 max-w-xl text-white xl:left-20">
                  <p className="text-[0.95rem] font-medium text-[#c8f56a]">{String(n + 1).padStart(2, "0")} / {String(farmStory.length).padStart(2, "0")} · {s.when}</p>
                  <h3 style={display} className="mt-3 text-[clamp(2rem,3.6vw,3.5rem)] font-bold leading-[1.02] tracking-[-0.04em]">{s.title}</h3>
                  <p className="mt-4 text-[1.0625rem] leading-relaxed text-white/80">{s.body}</p>
                </div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>
      {/* Phones and tablets: stacked chapters */}
      <section className="space-y-3 bg-[#0c1f16] p-3 lg:hidden">
        {farmStory.map((s) => (
          <div key={s.when} className="relative aspect-[4/5] overflow-hidden rounded-2xl text-white sm:aspect-[16/10]">
            <Image src={s.image} alt={s.alt} fill sizes="100vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
            <div className="absolute inset-x-5 bottom-5">
              <p className="text-[0.875rem] text-[#c8f56a]">{s.when}</p>
              <h3 style={display} className="mt-1 text-[1.6rem] font-bold leading-tight tracking-tight">{s.title}</h3>
              <p className="mt-2 text-[0.95rem] text-white/80">{s.body}</p>
            </div>
          </div>
        ))}
      </section>
    </>
  );
}

export default function CinematicDemo() {
  return (
    <main className="bg-[#f6f7f4] text-[#0c1f16]">
      <Header />
      <Hero />
      <Statement />
      <Chapters />

      {/* Figures */}
      <section className="mx-auto max-w-[90rem] px-5 py-24 sm:px-10 lg:py-32">
        <div className="grid border-t border-[#0c1f16] sm:grid-cols-2 lg:grid-cols-4">
          {proof.map((p, n) => (
            <FadeUp key={p.label} delay={n * 0.08} className={`border-b border-black/10 py-8 lg:border-b-0 ${n > 0 ? "lg:border-l lg:pl-8" : ""} lg:pr-8`}>
              <CountUp to={p.value} suffix={p.suffix} className="block text-[clamp(2.75rem,4.6vw,4.25rem)] font-bold leading-none tracking-[-0.045em] text-[#0a7a46]" />
              <p className="mt-4 text-[1.0625rem] font-semibold">{p.label}</p>
              <p className="mt-1 text-[0.925rem] text-black/55">{p.note}</p>
            </FadeUp>
          ))}
        </div>
      </section>

      {/* Programmes: tall photographs, text revealed on hover */}
      <section className="mx-auto max-w-[90rem] px-5 pb-28 sm:px-10">
        <FadeUp>
          <h2 style={display} className="text-[clamp(2.25rem,4.8vw,4.25rem)] font-bold leading-[0.98] tracking-[-0.045em]">Study, research, train.</h2>
        </FadeUp>
        <div className="mt-12 grid gap-4 md:grid-cols-3">
          {programmes.map((p, n) => (
            <FadeUp key={p.title} delay={n * 0.08}>
              <Link href={p.href} className="group relative block aspect-[3/4] overflow-hidden rounded-2xl text-white">
                <Image src={p.image} alt="" fill sizes="(min-width:768px) 33vw, 100vw" className="object-cover transition-transform duration-[900ms] group-hover:scale-[1.06]" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent transition-opacity duration-500" />
                <div className="absolute inset-x-6 bottom-6">
                  <h3 style={display} className="flex items-center justify-between text-[1.6rem] font-bold tracking-tight">
                    {p.title} <ArrowUpRight className="size-6 transition-transform duration-500 group-hover:-translate-y-1 group-hover:translate-x-1" />
                  </h3>
                  <p className="mt-2 max-h-0 overflow-hidden text-[0.975rem] leading-relaxed text-white/80 opacity-0 transition-all duration-500 group-hover:max-h-32 group-hover:opacity-100 max-md:max-h-32 max-md:opacity-100">{p.text}</p>
                </div>
              </Link>
            </FadeUp>
          ))}
        </div>
      </section>

      <section className="border-t border-black/10 py-20">
        <p className="mb-8 text-center text-[0.95rem] text-black/55">Funded by TETFund. Working with</p>
        <LogoMarquee />
      </section>

      <footer className="bg-[#0c1f16] px-5 py-20 text-white sm:px-10">
        <div className="mx-auto flex max-w-[90rem] flex-col justify-between gap-10 lg:flex-row lg:items-end">
          <h2 style={display} className="max-w-3xl text-[clamp(2.25rem,5vw,4.5rem)] font-bold leading-[0.98] tracking-[-0.045em]">
            Fund the research. Host a student. Build a programme.
          </h2>
          <a href="#" className="inline-flex h-14 items-center gap-2 self-start rounded-full bg-[#c8f56a] px-8 text-[1rem] font-semibold text-[#0c1f16] lg:self-auto">Partner with the Centre <ArrowUpRight className="size-5" /></a>
        </div>
      </footer>
    </main>
  );
}
