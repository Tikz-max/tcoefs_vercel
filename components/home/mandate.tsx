import Link from "next/link";
import type { StatView } from "@/lib/content/defaults";

/**
 * The Centre's mission in one statement, with the headline figures that are
 * edited in Admin > Homepage Figures.
 */
export default function Mandate({ stats }: { stats: StatView[] }) {
  return (
    <section aria-labelledby="mandate" className="bg-paper py-16 sm:py-24">
      <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-6">
          <p className="text-[0.9375rem] font-medium text-pine">Our mission</p>
          <h2 id="mandate" className="display display-lg mt-4 text-ink">
            To enhance access by all people to safe and nutritious food needed
            to maintain a healthy and active life.
          </h2>
          <p className="mt-6 max-w-xl text-[1.0625rem] leading-relaxed text-stone">
            Established under the Tertiary Education Trust Fund at the
            University of Jos, the Centre brings agricultural economics,
            animal and crop science, veterinary medicine and the social
            sciences to bear on how Nigeria feeds itself.
          </p>
          <Link href="/about" className="mt-7 inline-block text-[0.9375rem] font-semibold text-pine underline-offset-4 hover:underline">
            About the Centre
          </Link>
        </div>
        <dl className="grid grid-cols-2 content-start gap-px self-start overflow-hidden rounded border border-line bg-line lg:col-span-6">
          {stats.map((s) => (
            <div key={s.label} className="bg-white p-6 sm:p-7">
              <dd className="font-display text-[clamp(2rem,3vw,2.75rem)] font-medium leading-none tracking-[-0.03em] text-forest">
                {s.value.toLocaleString()}
                {s.suffix}
              </dd>
              <dt className="mt-3 text-[0.9375rem] font-semibold leading-snug text-ink">{s.label}</dt>
              {s.description && (
                <p className="mt-1.5 text-[0.875rem] leading-relaxed text-stone">{s.description}</p>
              )}
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
