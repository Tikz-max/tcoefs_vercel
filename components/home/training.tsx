import Image from "next/image";
import Link from "next/link";

const course = [
  "Why produce is lost after harvest, and how to stop it",
  "Sorting, grading, processing and packaging in practical groups",
  "A field trip to EcoFarms and Agro Services",
  "A business plan from every group, and a certificate for every participant",
];

/** Short courses, shown through the February 2026 post-harvest course. */
export default function Training() {
  return (
    <section aria-labelledby="training" className="bg-paper py-16 sm:py-24">
      <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-14">
        <div className="order-2 grid grid-cols-2 gap-3 sm:gap-4 lg:order-1 lg:col-span-7">
          <div className="relative col-span-2 aspect-[16/9] overflow-hidden rounded-md bg-mist">
            <Image
              src="/field/postharvest-certificates.webp"
              alt="Course participants holding their certificates outside the Centre building"
              fill
              sizes="(min-width: 1024px) 55vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="relative aspect-square overflow-hidden rounded-md bg-mist">
            <Image
              src="/field/postharvest-sorting.webp"
              alt="Participants sorting tomatoes and peppers on a training table"
              fill
              sizes="(min-width: 1024px) 27vw, 50vw"
              className="object-cover"
            />
          </div>
          <div className="relative aspect-square overflow-hidden rounded-md bg-mist">
            <Image
              src="/field/postharvest-prep.webp"
              alt="Young participants preparing chopped vegetables together"
              fill
              sizes="(min-width: 1024px) 27vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>

        <div className="order-1 lg:order-2 lg:col-span-5 lg:py-4">
          <p className="text-[0.9375rem] font-medium text-pine">Short courses</p>
          <h2 id="training" className="display display-xl mt-4 text-ink">
            Training people leave able to use
          </h2>
          <p className="mt-6 text-[1.0625rem] leading-relaxed text-stone">
            The two-week course in post-harvest management of fresh produce
            (16 February to 1 March 2026) was built around doing, not
            listening.
          </p>
          <ul className="mt-7 divide-y divide-line border-y border-line">
            {course.map((c) => (
              <li key={c} className="py-3.5 text-[0.9375rem] leading-snug text-ink">
                {c}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-[0.9375rem] leading-relaxed text-stone">
            Courses in animal products processing and in sheep and goat
            breeding were also offered in 2026, open to students,
            professionals and groups.
          </p>
          <Link
            href="/programmes/training-extension"
            className="mt-8 inline-flex h-12 items-center rounded-md bg-forest px-6 text-[0.9375rem] font-semibold text-white transition-colors hover:bg-leaf"
          >
            See training and courses
          </Link>
        </div>
      </div>
    </section>
  );
}
