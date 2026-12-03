import Image from "next/image";
import Link from "next/link";
import { FadeUp, LogoMarquee } from "@/components/site/fx";

const G = "/field/gallery/";

const work = [
  {
    who: "U.S. Livestock Genetics Export and Reproduction Specialty Group",
    what: "A week-long evaluation mission in October 2025, an online breeding and genetics webinar, and an on-site readiness evaluation and training in November 2026.",
  },
  {
    who: "Plateau State Government and Plateau L-PRES",
    what: "Plateau is the pilot state, chosen from five, for the small ruminant breed improvement programme.",
  },
  {
    who: "Sasakawa Africa Association and GIZ",
    what: "Talks on bringing climate-smart and regenerative farming, including potato agroforestry, into curricula and training.",
  },
  {
    who: "TETFund",
    what: "Funder of the Centre. Its evaluators inspected the farm in 2026 and commended the move to income-generating production.",
  },
];

/** Collaborators at work with the Centre, in photographs, then their logos. */
export default function PartnersField() {
  return (
    <section aria-labelledby="partners-field" className="bg-paper py-24 sm:py-32">
      <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-5">
          <FadeUp>
            <p className="text-[0.95rem] font-medium text-pine">Partners in the field</p>
            <h2 id="partners-field" className="display mt-3 text-[clamp(2.25rem,4.4vw,3.75rem)] text-ink">
              Working with partners from Plateau to the United States
            </h2>
          </FadeUp>
          <ul className="mt-9 divide-y divide-line border-y border-line">
            {work.map((w, i) => (
              <li key={w.who} className="py-5">
                <FadeUp delay={i * 0.06}>
                  <p className="font-display text-[1.15rem] font-bold leading-snug tracking-[-0.02em] text-ink">{w.who}</p>
                  <p className="mt-1.5 text-[0.975rem] leading-relaxed text-stone">{w.what}</p>
                </FadeUp>
              </li>
            ))}
          </ul>
          <Link href="/partnerships" className="mt-8 inline-flex h-12 items-center rounded-full bg-forest px-7 text-[0.975rem] font-semibold text-white transition-colors hover:bg-leaf">
            Become a partner
          </Link>
        </div>

        <div className="grid grid-cols-6 gap-3 sm:gap-4 lg:col-span-7">
          <FadeUp className="col-span-6">
            <figure className="group relative aspect-[16/10] overflow-hidden rounded-[24px]">
              <Image quality={90} src={`${G}2025-10-14_uslge-rsg-vet-hospital_01.webp`} alt="The U.S. delegation and Centre staff with sheep and goats at the Veterinary Teaching Hospital" fill sizes="(min-width:1024px) 55vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
              <figcaption className="absolute bottom-4 left-4 right-4 rounded-2xl bg-black/55 px-4 py-2.5 text-[0.85rem] text-white backdrop-blur">
                U.S. delegation at the Veterinary Teaching Hospital, University of Jos, October 2025
              </figcaption>
            </figure>
          </FadeUp>
          <FadeUp delay={0.06} className="col-span-3">
            <figure className="relative aspect-[4/3] overflow-hidden rounded-[24px]">
              <Image quality={90} src={`${G}2025-10-19_uslge-rsg-nvri-vom_02.webp`} alt="Visitors viewing laboratory equipment at NVRI, Vom" fill sizes="(min-width:1024px) 27vw, 50vw" className="object-cover" />
              <figcaption className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-[0.78rem] font-medium text-ink">NVRI, Vom</figcaption>
            </figure>
          </FadeUp>
          <FadeUp delay={0.12} className="col-span-3">
            <figure className="relative aspect-[4/3] overflow-hidden rounded-[24px]">
              <Image quality={90} src={`${G}2025-10-18_uslge-rsg-farmer-visit_03.webp`} alt="Hand-feeding goats during the field visit to local farmers" fill sizes="(min-width:1024px) 27vw, 50vw" className="object-cover" />
              <figcaption className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-[0.78rem] font-medium text-ink">With local farmers</figcaption>
            </figure>
          </FadeUp>
          <FadeUp delay={0.18} className="col-span-6">
            <figure className="relative aspect-[21/9] overflow-hidden rounded-[24px]">
              <Image quality={90} src={`${G}2025-10-18_uslge-rsg-lpres-office_01.webp`} alt="The delegation and hosts outdoors at the Plateau L-PRES office, between livestock project banners" fill sizes="(min-width:1024px) 55vw, 100vw" className="object-cover object-[center_40%]" />
              <figcaption className="absolute bottom-3 left-3 rounded-full bg-white/90 px-3 py-1 text-[0.78rem] font-medium text-ink">Plateau L-PRES office, October 2025</figcaption>
            </figure>
          </FadeUp>
        </div>
      </div>

      <div className="mt-20">
        <p className="shell mb-7 text-[0.95rem] text-stone">Funded by TETFund and working with</p>
        <LogoMarquee />
      </div>
    </section>
  );
}
