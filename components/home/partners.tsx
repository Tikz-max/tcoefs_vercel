import Link from "next/link";
import { PartnerLogos } from "@/components/site/fx";
import { CapsTitle } from "@/components/site/ui";

/** The Centre's funder, host and partners as a set of logos. */
export default function Partners() {
  return (
    <section aria-labelledby="partners-title" className="border-t border-line bg-white py-20 sm:py-24">
      <div className="shell">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 id="partners-title" className="display title-caps display-lg text-forest">
              <CapsTitle text="Working *with partners*" />
            </h2>
            <p className="mt-4 max-w-2xl text-[1.0625rem] leading-relaxed text-stone">
              From Plateau State to the United States: government, universities, development agencies and industry.
            </p>
          </div>
          <Link href="/partnerships" className="link-rule shrink-0 self-start text-[0.9375rem] font-bold text-leaf md:self-auto">
            Partner with us
          </Link>
        </div>
        <div className="mt-10">
          <PartnerLogos />
        </div>
      </div>
    </section>
  );
}
