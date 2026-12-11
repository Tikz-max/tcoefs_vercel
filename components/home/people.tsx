import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Play } from "lucide-react";
import { FadeUp } from "@/components/site/fx";
import { getTeam } from "@/lib/content/team";
import { socials } from "@/lib/site";
import type { StatView } from "@/lib/content/defaults";
import { CapsTitle } from "@/components/site/ui";

/** The people: Director, a wall of the team, headline figures (Admin > Homepage Figures) and the film channel. */
export default async function People({ stats }: { stats: StatView[] }) {
  const { director, deputies, scientificTeam, supportTeam } = await getTeam();
  const faces = [...deputies, ...scientificTeam, ...supportTeam].filter((p) => p.image).slice(0, 18);
  const youtube = socials.find((s) => /youtube/i.test(s.label));

  return (
    <section aria-labelledby="people-title" className="bg-paper py-24 sm:py-32">
      <div className="shell grid gap-4 lg:grid-cols-12">
        <FadeUp className="lg:col-span-8">
          <div className="h-full rounded-[8px] border border-black/[0.06] bg-mist p-7 sm:p-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow text-pine">Our people</p>
                <h2 id="people-title" className="display title-caps display-lg mt-3 text-forest">
                  <CapsTitle text="*Scientists, teachers* and administrators" />
                </h2>
              </div>
              <Link href="/about/leadership" className="inline-flex items-center gap-1.5 text-[0.975rem] font-semibold text-pine">
                Meet the team <ArrowUpRight className="size-4" />
              </Link>
            </div>
            <ul className="mt-8 grid grid-cols-4 gap-2.5 sm:grid-cols-6 sm:gap-3">
              {faces.map((p) => (
                <li key={p.slug}>
                  <Link href={`/about/leadership/${p.slug}`} className="group relative block aspect-square overflow-hidden rounded-[8px] bg-[#dfe3dc]" title={p.name}>
                    <Image
                      src={p.image!}
                      alt={p.name}
                      fill
                      sizes="(min-width:640px) 110px, 22vw"
                      className="object-cover grayscale transition duration-500 group-hover:scale-105 group-hover:grayscale-0"
                      style={{ objectPosition: p.imagePosition ?? "center top" }}
                    />
                  </Link>
                </li>
              ))}
            </ul>
            {director && (
              <Link href={`/about/leadership/${director.slug}`} className="group mt-8 flex items-center gap-4 border-t border-black/[0.07] pt-6">
                <span className="relative size-16 shrink-0 overflow-hidden rounded-full">
                  {director.image && <Image src={director.image} alt="" fill sizes="64px" className="object-cover" />}
                </span>
                <span className="text-[0.975rem] leading-relaxed text-stone">
                  <span className="font-display font-bold text-ink group-hover:text-pine">{director.name}</span>, Director. Took office in April
                  2025 and has led the Centre&apos;s move to enterprise-driven farming, stronger research capacity and new partnerships.
                </span>
              </Link>
            )}
          </div>
        </FadeUp>

        <div className="flex flex-col gap-4 lg:col-span-4">
          <FadeUp delay={0.06}>
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-[8px] bg-forest/10">
              {stats.map((s) => (
                <div key={s.label} className="bg-forest p-5 text-white">
                  <dd className="font-display text-[2.1rem] font-bold leading-none tracking-[-0.04em] text-lime">
                    {s.value.toLocaleString()}
                    {s.suffix}
                  </dd>
                  <dt className="mt-2 text-[0.85rem] leading-snug text-white/80">{s.label}</dt>
                </div>
              ))}
            </dl>
          </FadeUp>
          {youtube && (
            <FadeUp delay={0.12} className="flex-1">
              <a href={youtube.href} target="_blank" rel="noopener noreferrer" className="group relative flex h-full min-h-[15rem] items-end overflow-hidden rounded-[8px] bg-forest p-7 text-white">
                <Image src="/field/lai-demo.webp" alt="" fill sizes="(min-width:1024px) 30vw, 100vw" className="object-cover opacity-55 transition-transform duration-700 group-hover:scale-105" />
                <span className="absolute left-1/2 top-1/2 grid size-16 -translate-x-1/2 -translate-y-[70%] place-items-center rounded-full bg-lime text-ink transition-transform group-hover:scale-110">
                  <Play className="ml-0.5 size-6" />
                </span>
                <span className="relative">
                  <span className="block font-display text-[1.4rem] font-bold leading-tight tracking-[-0.02em]">See the Centre at work</span>
                  <span className="mt-1 block text-[0.9rem] text-white/75">Films on our YouTube channel</span>
                </span>
              </a>
            </FadeUp>
          )}
        </div>
      </div>
    </section>
  );
}
