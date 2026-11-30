import Image from "next/image";
import Link from "next/link";

const facts = [
  "Plateau State is the pilot, chosen from five participating states.",
  "Ouda, Balami, Red Sokoto and Sahel ewes were selected, weighed and health-checked in October 2026.",
  "Hands-on training at the University of Jos Veterinary Teaching Hospital began in November 2026.",
];

/** The small ruminant genetics programme. */
export default function Livestock() {
  return (
    <section aria-labelledby="livestock" className="bg-forest py-16 text-white sm:py-24">
      <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-14">
        <div className="lg:col-span-5 lg:py-4">
          <p className="text-[0.9375rem] font-medium text-wheat">
            Small Ruminant Development Enhancement Programme
          </p>
          <h2 id="livestock" className="display display-xl mt-4 text-white">
            Better sheep and goats for Plateau&apos;s farmers
          </h2>
          <p className="mt-6 text-[1.0625rem] leading-relaxed text-white/80">
            Nigeria keeps one of Africa&apos;s largest sheep and goat
            populations, yet most animals give far less meat and milk than they
            could. With U.S. Livestock Genetics Export, Reproduction Specialty
            Group, the Plateau State Government and the Cochran Fellows
            (Nigeria Chapter), the Centre is training veterinarians,
            technicians and students in laparoscopic artificial insemination
            and embryo transfer.
          </p>
          <ul className="mt-8 space-y-4 border-t border-white/15 pt-6">
            {facts.map((f) => (
              <li key={f} className="flex gap-3 text-[0.9375rem] leading-relaxed text-white/90">
                <span aria-hidden="true" className="mt-[0.6rem] size-1.5 shrink-0 rounded-full bg-wheat" />
                {f}
              </li>
            ))}
          </ul>
          <Link
            href="/programmes/research-innovation"
            className="mt-9 inline-flex h-12 items-center rounded-md bg-wheat px-6 text-[0.9375rem] font-semibold text-ink transition-colors hover:bg-[#e6b542]"
          >
            See our research
          </Link>
        </div>

        <div className="grid grid-cols-6 grid-rows-[auto_auto] gap-3 sm:gap-4 lg:col-span-7">
          <div className="relative col-span-6 aspect-[16/10] overflow-hidden rounded-md">
            <Image
              src="/field/pen-goats.webp"
              alt="Goats and sheep moving through the animal pen at the Veterinary Teaching Hospital"
              fill
              sizes="(min-width: 1024px) 55vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="relative col-span-3 aspect-[4/3] overflow-hidden rounded-md">
            <Image
              src="/field/sheep-weighing.webp"
              alt="A ewe being weighed in a sling while a team member records the reading"
              fill
              sizes="(min-width: 1024px) 27vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="relative col-span-3 aspect-[4/3] overflow-hidden rounded-md">
            <Image
              src="/field/lab-microscope.webp"
              alt="A trainee in a white coat looking into a microscope"
              fill
              sizes="(min-width: 1024px) 27vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
