"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { farmStory } from "@/lib/content/field";

/**
 * The Centre's turnaround, told in order. On large screens the photograph
 * stays in view and changes as each step scrolls past; on phones every step
 * carries its own photograph.
 */
export default function FarmStory() {
  const [active, setActive] = useState(0);
  const stepRefs = useRef<(HTMLLIElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const i = Number((entry.target as HTMLElement).dataset.index);
            setActive(i);
          }
        });
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    stepRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <section aria-labelledby="farm-story" className="border-t border-line bg-mist py-16 sm:py-24">
      <div className="shell">
        <div className="max-w-3xl">
          <h2 id="farm-story" className="display display-xl text-ink">
            From idle land to a working farm
          </h2>
          <p className="mt-4 max-w-2xl text-[1.0625rem] leading-relaxed text-stone">
            In a little over a year the Centre put its land and greenhouse to
            work, and paid for each step with what the last one earned.
          </p>
        </div>

        <div className="mt-12 grid gap-12 lg:mt-16 lg:grid-cols-12 lg:gap-14">
          {/* Photograph that follows the story (large screens) */}
          <div className="hidden lg:col-span-7 lg:block">
            <div className="sticky top-28">
              <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-[#dfe3dc]">
                {farmStory.map((step, i) => (
                  <Image
                    key={step.image}
                    src={step.image}
                    alt={i === active ? step.alt : ""}
                    aria-hidden={i !== active}
                    fill
                    sizes="(min-width: 1024px) 55vw, 0px"
                    className={`object-cover transition-opacity duration-700 motion-reduce:transition-none ${
                      i === active ? "opacity-100" : "opacity-0"
                    }`}
                  />
                ))}
              </div>
              <ol className="mt-4 flex gap-1.5" aria-hidden="true">
                {farmStory.map((step, i) => (
                  <li
                    key={step.when}
                    className={`h-[3px] flex-1 rounded-full transition-colors duration-500 ${
                      i <= active ? "bg-forest" : "bg-ink/15"
                    }`}
                  />
                ))}
              </ol>
            </div>
          </div>

          <ol className="lg:col-span-5">
            {farmStory.map((step, i) => (
              <li
                key={step.when}
                ref={(el) => {
                  stepRefs.current[i] = el;
                }}
                data-index={i}
                className={`border-t border-ink/15 py-8 first:border-t-0 first:pt-0 lg:flex lg:min-h-[62vh] lg:flex-col lg:justify-center lg:border-t-0 lg:py-0 ${
                  i === active ? "" : "lg:opacity-45"
                } transition-opacity duration-500`}
              >
                <div className="relative mb-6 aspect-[4/3] overflow-hidden rounded-md bg-[#dfe3dc] lg:hidden">
                  <Image
                    src={step.image}
                    alt={step.alt}
                    fill
                    sizes="(min-width: 1024px) 0px, 100vw"
                    className="object-cover"
                  />
                </div>
                <p className="text-[0.875rem] font-semibold text-pine">{step.when}</p>
                <h3 className="display display-md mt-2 text-ink">{step.title}</h3>
                <p className="mt-3 max-w-[38ch] text-[1rem] leading-relaxed text-stone">
                  {step.body}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
