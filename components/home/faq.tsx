"use client";

import { useState } from "react";
import { ABOUT_FAQS as faqs } from "@/lib/content/faq";
import { Reveal, SplitText } from "@/components/site/motion";
import { Eyebrow, TextLink } from "@/components/site/ui";

export default function Faq() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="bg-mist py-16 sm:py-20 lg:py-24">
      <div className="shell grid gap-x-12 gap-y-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <Reveal y={12}>
              <Eyebrow index="08" className="mb-6">
                Frequently asked
              </Eyebrow>
            </Reveal>
            <SplitText
              as="h2"
              text="Questions, *answered.*"
              className="display display-lg block"
            />
            <Reveal delay={0.15}>
              <p className="mt-6 max-w-xs text-[0.9875rem] leading-relaxed text-stone">
                Cannot find what you are looking for? The Centre's team will be
                glad to help.
              </p>
              <TextLink href="/faq" className="mt-6 text-pine">
                All questions and answers
              </TextLink>
            </Reveal>
          </div>
        </div>

        <div className="lg:col-span-7 lg:col-start-6">
          <ul className="border-b border-ink/20">
            {faqs.map((faq, i) => {
              const isOpen = open === i;
              return (
                <Reveal as="li" key={faq.question} delay={i * 0.03} y={14}>
                  <div className="border-t border-ink/20">
                    <h3>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`faq-panel-${i}`}
                        id={`faq-trigger-${i}`}
                        onClick={() => setOpen(isOpen ? null : i)}
                        className="group flex w-full items-start justify-between gap-6 py-6 text-left"
                      >
                        <span
                          className={`text-[1.125rem] font-semibold leading-snug transition-colors duration-300 sm:text-[1.4rem] ${
                            isOpen ? "text-pine" : "text-ink group-hover:text-pine"
                          }`}
                        >
                          {faq.question}
                        </span>
                        <span
                          aria-hidden="true"
                          className={`relative mt-1 grid size-8 shrink-0 place-items-center rounded-full border transition-colors duration-500 ${
                            isOpen
                              ? "border-pine bg-pine text-paper"
                              : "border-ink/25 group-hover:border-pine"
                          }`}
                        >
                          <span className="absolute h-px w-3 bg-current" />
                          <span
                            className={`absolute h-3 w-px bg-current transition-transform duration-500 ease-expo ${
                              isOpen ? "rotate-90 scale-y-0" : ""
                            }`}
                          />
                        </span>
                      </button>
                    </h3>
                    <div id={`faq-panel-${i}`} role="region" aria-labelledby={`faq-trigger-${i}`} className={`fold ${isOpen ? "is-open" : ""}`}>
                      <div>
                          <div className="max-w-2xl pb-8 pr-10 text-[1rem] leading-relaxed text-stone">
                            <p>{faq.answer}</p>
                            {faq.points && (
                              <ul className="mt-4 space-y-2.5">
                                {faq.points.map((point) => (
                                  <li key={point} className="flex gap-3">
                                    <span
                                      aria-hidden="true"
                                      className="mt-[0.65em] h-px w-4 shrink-0 bg-wheat-deep"
                                    />
                                    {point}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                      </div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
