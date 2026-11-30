import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { Counter, Reveal, RevealImage, SplitText } from "@/components/site/motion";
import { Eyebrow } from "@/components/site/ui";

type Tone = "light" | "dark";

/** Editorial index: numbered rows with a serif title and a description. */
export function IndexRows({
  items,
  tone = "light",
  className = "",
}: {
  items: { title: string; description?: string; meta?: string; icon?: LucideIcon }[];
  tone?: Tone;
  className?: string;
}) {
  const dark = tone === "dark";
  const rule = dark ? "border-line-inverse" : "border-line";
  return (
    <ol className={`border-b ${rule} ${className}`}>
      {items.map((item, i) => {
        return (
          <Reveal as="li" key={item.title} delay={i * 0.04} y={18}>
            <div
              className={`group relative grid gap-x-10 gap-y-2 border-t py-7 lg:grid-cols-12 lg:items-baseline ${rule}`}
            >
              <span
                aria-hidden="true"
                className={`absolute inset-x-0 -top-px h-px origin-left scale-x-0 transition-transform duration-300 ease-expo group-hover:scale-x-100 ${dark ? "bg-lime" : "bg-forest"}`}
              />
              <h3
                className={`display display-md transition-transform duration-300 ease-expo lg:col-span-6 ${dark ? "text-white" : "text-ink"}`}
              >
                {item.title}
              </h3>
              <div className="lg:col-span-5 lg:col-start-8">
                {item.description && (
                  <p
                    className={`text-[0.9875rem] leading-relaxed ${dark ? "text-white/65" : "text-stone"}`}
                  >
                    {item.description}
                  </p>
                )}
                {item.meta && (
                  <p
                    className={`mt-4 border-l-2 pl-4 text-[0.9rem] leading-relaxed ${dark ? "border-wheat text-white/80" : "border-wheat-deep text-ink/80"}`}
                  >
                    {item.meta}
                  </p>
                )}
              </div>
            </div>
          </Reveal>
        );
      })}
    </ol>
  );
}

export type Stat = {
  value?: number;
  display?: string;
  suffix?: string;
  label: string;
  description?: string;
};

/** Large figures separated by hairlines. */
export function StatRow({
  stats,
  tone = "light",
  className = "",
}: {
  stats: Stat[];
  tone?: Tone;
  className?: string;
}) {
  const dark = tone === "dark";
  const cols =
    stats.length === 3 ? "lg:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-4";
  return (
    <dl
      className={`grid border-t ${dark ? "border-white/40" : "border-ink"} ${cols} ${className}`}
    >
      {stats.map((s, i) => (
        <Reveal
          key={s.label}
          delay={i * 0.08}
          className={`border-b py-8 lg:border-b-0 lg:py-10 ${dark ? "border-line-inverse" : "border-line"} ${
            i > 0 ? "lg:border-l lg:pl-8" : ""
          } ${stats.length !== 3 && i % 2 === 1 ? "sm:border-l sm:pl-8" : ""} sm:pr-8`}
        >
          <dd
            className={`display text-[clamp(2.25rem,3.4vw,3rem)] leading-none ${dark ? "text-lime" : "text-forest"}`}
          >
            {typeof s.value === "number" ? (
              <Counter value={s.value} suffix={s.suffix} />
            ) : (
              s.display
            )}
          </dd>
          <dt
            className={`mt-5 text-[1.0625rem] font-medium leading-snug ${dark ? "text-white" : "text-ink"}`}
          >
            {s.label}
          </dt>
          {s.description && (
            <p
              className={`mt-2 text-[0.9rem] leading-relaxed ${dark ? "text-white/60" : "text-stone"}`}
            >
              {s.description}
            </p>
          )}
        </Reveal>
      ))}
    </dl>
  );
}

/** Grid of ruled cells, each with an icon, title and description. */
export function FeatureGrid({
  items,
  columns = 3,
  tone = "light",
  className = "",
}: {
  items: { icon?: LucideIcon; title: string; description?: string; tag?: string }[];
  columns?: 2 | 3 | 4;
  tone?: Tone;
  className?: string;
}) {
  const dark = tone === "dark";
  const cols = {
    2: "sm:grid-cols-2",
    3: "sm:grid-cols-2 lg:grid-cols-3",
    4: "sm:grid-cols-2 lg:grid-cols-4",
  }[columns];
  return (
    <ul className={`grid gap-4 ${cols} ${className}`}>
      {items.map((item, i) => {
        const Icon = item.icon;
        return (
          <li key={item.title}>
            <Reveal delay={(i % columns) * 0.07} y={16} className="h-full">
              <div
                className={`group flex h-full flex-col rounded-[24px] p-7 transition-[transform,background-color] duration-500 hover:-translate-y-1 sm:p-8 ${
                  dark ? "bg-white/[0.06] ring-1 ring-white/10 hover:bg-white/[0.1]" : "border border-black/[0.06] bg-white hover:shadow-[0_24px_48px_-28px_rgb(12_31_22_/_0.35)]"
                }`}
              >
                <div className="flex items-start justify-between gap-4">
                  {Icon ? (
                    <span className={`grid size-12 place-items-center rounded-2xl transition-colors duration-500 ${dark ? "bg-lime/15 text-lime" : "bg-mist text-pine group-hover:bg-lime group-hover:text-ink"}`}>
                      <Icon strokeWidth={1.6} className="size-6" />
                    </span>
                  ) : (
                    <span />
                  )}
                  {item.tag && (
                    <span className={`rounded-full px-3 py-1 text-[0.78rem] font-semibold ${dark ? "bg-white/10 text-white/80" : "bg-mist text-stone"}`}>{item.tag}</span>
                  )}
                </div>
                <h3 className={`mt-10 font-display text-[1.375rem] font-bold leading-[1.15] tracking-[-0.025em] ${dark ? "text-white" : "text-ink"}`}>
                  {item.title}
                </h3>
                {item.description && (
                  <p className={`mt-3 text-[0.975rem] leading-relaxed ${dark ? "text-white/70" : "text-stone"}`}>
                    {item.description}
                  </p>
                )}
              </div>
            </Reveal>
          </li>
        );
      })}
    </ul>
  );
}

/** Photograph beside a titled block of content. */
export function SplitFeature({
  image,
  imageAlt,
  secondaryImage,
  secondaryAlt = "",
  eyebrow,
  index,
  title,
  children,
  reverse = false,
  tone = "light",
  aspect = "aspect-[4/5]",
  imagePosition,
  badge,
}: {
  image: string;
  imageAlt: string;
  secondaryImage?: string;
  secondaryAlt?: string;
  eyebrow?: string;
  index?: string;
  title: string;
  children: ReactNode;
  reverse?: boolean;
  tone?: Tone;
  aspect?: string;
  imagePosition?: string;
  badge?: { value: string; label: string };
}) {
  const dark = tone === "dark";
  return (
    <div className="grid items-center gap-x-12 gap-y-12 lg:grid-cols-12">
      <div
        className={`relative lg:col-span-6 ${reverse ? "lg:order-2 lg:col-start-7" : ""}`}
      >
        <RevealImage
          src={image}
          alt={imageAlt}
          sizes="(min-width: 1024px) 46vw, 100vw"
          className={`${aspect} rounded-[24px] bg-forest`}
          imageClassName={imagePosition}
        />
        {secondaryImage && (
          <RevealImage
            src={secondaryImage}
            alt={secondaryAlt}
            sizes="(min-width: 1024px) 18vw, 40vw"
            delay={0.2}
            parallax={10}
            className={`absolute -bottom-8 hidden aspect-[4/3] w-[42%] rounded-[20px] bg-forest shadow-[0_30px_60px_-20px_rgb(8_23_15_/_0.5)] ring-4 sm:block ${
              dark ? "ring-forest" : "ring-paper"
            } ${reverse ? "-left-6" : "-right-6"}`}
          />
        )}
        {badge && (
          <Reveal
            delay={0.3}
            className={`absolute top-6 rounded-2xl bg-lime px-5 py-4 text-ink shadow-xl ${reverse ? "right-6" : "left-6"}`}
          >
            <p className="display text-[2.25rem] leading-none">{badge.value}</p>
            <p className="mt-2 text-[0.85rem] font-semibold">{badge.label}</p>
          </Reveal>
        )}
      </div>
      <div
        className={`lg:col-span-5 ${reverse ? "lg:order-1 lg:col-start-1" : "lg:col-start-8"}`}
      >
        {eyebrow && (
          <Reveal y={12}>
            <Eyebrow tone={tone} index={index} className="mb-6">
              {eyebrow}
            </Eyebrow>
          </Reveal>
        )}
        <SplitText
          as="h2"
          text={title}
          className={`display display-lg block ${dark ? "text-white" : "text-ink"}`}
        />
        <div
          className={`prose-body mt-7 space-y-5 ${dark ? "text-white/70" : "text-stone"}`}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

/** Body copy paragraph that reveals on scroll. */
export function P({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <Reveal delay={delay} y={18} className={className}>
      <p>{children}</p>
    </Reveal>
  );
}

/** Pull statement set large in the display face. */
export function Statement({
  children,
  tone = "light",
  className = "",
}: {
  children: string;
  tone?: Tone;
  className?: string;
}) {
  return (
    <SplitText
      as="p"
      stagger={0.02}
      text={children}
      className={`display display-md block ${tone === "dark" ? "text-white" : "text-ink"} ${className}`}
    />
  );
}

/** Closing panel with a statement and one or two actions. */
export function CtaPanel({
  eyebrow,
  title,
  children,
  actions,
  tone = "pine",
}: {
  eyebrow?: string;
  title: string;
  children?: ReactNode;
  actions: ReactNode;
  tone?: "pine" | "mist";
}) {
  const dark = tone === "pine";
  return (
    <Reveal>
      <div
        className={`relative isolate grid gap-x-12 gap-y-8 overflow-hidden rounded-[28px] p-9 sm:p-14 lg:grid-cols-12 lg:items-end lg:p-16 ${
          dark ? "bg-forest text-white" : "border border-black/[0.06] bg-white text-ink"
        }`}
      >
        {dark && (
          <div aria-hidden="true" className="pointer-events-none absolute -right-1/4 -top-1/2 -z-10 h-[160%] w-[70%] rounded-full bg-[radial-gradient(closest-side,rgba(200,245,106,0.18),transparent)]" />
        )}
        <div className="relative lg:col-span-7">
          {eyebrow && (
            <Eyebrow tone={dark ? "dark" : "light"} className="mb-5">
              {eyebrow}
            </Eyebrow>
          )}
          <h2 className="display text-[clamp(2rem,3.8vw,3.25rem)]">{title.replace(/\*/g, "")}</h2>
        </div>
        <div className="relative lg:col-span-5">
          {children && (
            <div className={`prose-body ${dark ? "text-white/75" : "text-stone"}`}>{children}</div>
          )}
          <div className="mt-8 flex flex-wrap gap-3">{actions}</div>
        </div>
      </div>
    </Reveal>
  );
}
