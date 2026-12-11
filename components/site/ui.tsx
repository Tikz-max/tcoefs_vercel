import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { DrawRule, Reveal } from "@/components/site/motion";

type Tone = "light" | "dark";

function isExternal(href: string) {
  return /^(https?:|mailto:|tel:)/.test(href);
}

function SmartLink({
  href,
  className,
  children,
  download,
}: {
  href: string;
  className?: string;
  children: ReactNode;
  download?: boolean;
}) {
  if (isExternal(href) || href.startsWith("#") || download) {
    const newTab = href.startsWith("http");
    return (
      <a
        href={href}
        className={className}
        download={download}
        target={newTab ? "_blank" : undefined}
        rel={newTab ? "noopener noreferrer" : undefined}
      >
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

// Pill buttons in the manner of worldbank.org: a deep fill, bold label, and
// white on dark or photographic grounds.
const buttonVariants = {
  wheat: "bg-white text-leaf hover:bg-mist",
  ink: "bg-leaf text-white hover:bg-forest",
  pine: "bg-leaf text-white hover:bg-forest",
  "outline-light":
    "border-2 border-white/80 text-white hover:bg-white hover:text-leaf",
  "outline-dark":
    "border-2 border-leaf bg-white text-leaf hover:bg-leaf hover:text-white",
} as const;

export type ButtonVariant = keyof typeof buttonVariants;

function ButtonInner({
  children,
  icon,
}: {
  children: ReactNode;
  variant: ButtonVariant;
  icon?: "right" | "up-right";
}) {
  const Icon = icon === "up-right" ? ArrowUpRight : ArrowRight;
  return (
    <>
      <span>{children}</span>
      {icon && (
        <Icon
          aria-hidden="true"
          className="size-4 transition-transform duration-200 group-hover/btn:translate-x-0.5"
        />
      )}
    </>
  );
}

export const buttonClass = (variant: ButtonVariant, className = "") =>
  `group/btn inline-flex h-12 items-center justify-center gap-2 rounded-full px-8 text-[0.9375rem] font-bold leading-none transition-[color,background-color,border-color,transform] duration-200 active:scale-[.985] disabled:opacity-60 ${buttonVariants[variant]} ${className}`;

/** Primary call-to-action button. */
export function ButtonLink({
  href,
  children,
  variant = "ink",
  className,
  icon,
  download,
}: {
  href: string;
  children: ReactNode;
  variant?: ButtonVariant;
  className?: string;
  icon?: "right" | "up-right";
  download?: boolean;
}) {
  return (
    <SmartLink
      href={href}
      download={download}
      className={buttonClass(variant, className)}
    >
      <ButtonInner variant={variant} icon={icon}>
        {children}
      </ButtonInner>
    </SmartLink>
  );
}

export function SubmitButton({
  children,
  variant = "ink",
  disabled,
  className,
}: {
  children: ReactNode;
  variant?: ButtonVariant;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="submit"
      disabled={disabled}
      className={buttonClass(variant, className)}
    >
      <ButtonInner variant={variant}>{children}</ButtonInner>
    </button>
  );
}

/** Bold text link with a standing underline ("Learn more"). */
export function TextLink({
  href,
  children,
  className = "",
  icon = "none",
}: {
  href: string;
  children: ReactNode;
  className?: string;
  icon?: "right" | "up-right" | "none";
}) {
  const Icon = icon === "up-right" ? ArrowUpRight : ArrowRight;
  return (
    <SmartLink
      href={href}
      className={`group inline-flex items-center gap-1.5 text-[0.9375rem] font-bold ${className}`}
    >
      <span className="link-rule decoration-current/40 group-hover:decoration-current">{children}</span>
      {icon !== "none" && (
        <Icon className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
      )}
    </SmartLink>
  );
}

/** Small uppercase label above a heading. */
export function Eyebrow({
  children,
  tone = "light",
  className = "",
}: {
  children: ReactNode;
  tone?: Tone;
  className?: string;
  index?: string;
}) {
  return (
    <p
      className={`eyebrow ${tone === "dark" ? "text-lime" : "text-pine"} ${className}`}
    >
      {children}
    </p>
  );
}

/** Standard section opening: label, animated serif title and optional lede. */
export function SectionHeader({
  eyebrow,
  index,
  title,
  lede,
  tone = "light",
  className = "",
  size = "lg",
  aside,
}: {
  eyebrow?: string;
  index?: string;
  title: string;
  lede?: ReactNode;
  tone?: Tone;
  className?: string;
  size?: "md" | "lg" | "xl";
  aside?: ReactNode;
}) {
  const sizeClass =
    size === "xl" ? "display-xl" : size === "md" ? "display-md" : "display-lg";
  return (
    <div
      className={`grid gap-x-12 gap-y-6 lg:grid-cols-12 lg:items-end ${className}`}
    >
      <div className="lg:col-span-7">
        {eyebrow && (
          <Reveal y={12}>
            <Eyebrow tone={tone} index={index} className="mb-4">
              {eyebrow}
            </Eyebrow>
          </Reveal>
        )}
        <h2 className={`display title-caps ${sizeClass} block ${tone === "dark" ? "text-white" : "text-forest"}`}>
          <CapsTitle text={title} />
        </h2>
      </div>
      {(lede || aside) && (
        <Reveal delay={0.15} className="lg:col-span-5 lg:pb-2">
          {lede && (
            <p
              className={`lede ${tone === "dark" ? "text-white/70" : "text-stone"}`}
            >
              {lede}
            </p>
          )}
          {aside}
        </Reveal>
      )}
    </div>
  );
}

/**
 * Title text with the words between asterisks in bold and the rest light,
 * as in "OUR PRIORITIES" on worldbank.org (the case comes from CSS). A title
 * with no marked words is set bold throughout. A closing full stop is dropped.
 */
export function CapsTitle({ text }: { text: string }) {
  const t = text.trim().replace(/\.(\*?)$/, "$1");
  if (!t.includes("*")) return <strong>{t}</strong>;
  return (
    <>
      {t.split(/(\*[^*]+\*)/).filter(Boolean).map((part, i) =>
        part.startsWith("*") ? <strong key={i}>{part.slice(1, -1).replace(/\.$/, "")}</strong> : <span key={i}>{part}</span>,
      )}
    </>
  );
}

/** Ruled list with tick marks; each row reveals in turn. */
export function CheckList({
  items,
  tone = "light",
  className = "",
  columns = 1,
}: {
  items: string[];
  tone?: Tone;
  className?: string;
  columns?: 1 | 2;
}) {
  const dark = tone === "dark";
  return (
    <ul
      className={`${columns === 2 ? "grid gap-x-10 sm:grid-cols-2" : ""} ${className}`}
    >
      {items.map((item, i) => (
        <Reveal as="li" key={item} delay={i * 0.05} y={14}>
          <div
            className={`flex items-start gap-4 border-t py-4 ${dark ? "border-line-inverse" : "border-line"}`}
          >
            <span
              className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ${dark ? "bg-lime text-ink" : "bg-forest text-lime"}`}
            >
              <Check className="size-3" strokeWidth={3} />
            </span>
            <span
              className={`text-[0.9875rem] leading-snug ${dark ? "text-white/85" : "text-ink/85"}`}
            >
              {item}
            </span>
          </div>
        </Reveal>
      ))}
    </ul>
  );
}

/** Ruled, numbered list for sequences and commitments. */
export function NumberedList({
  items,
  tone = "light",
  className = "",
}: {
  items: string[];
  tone?: Tone;
  className?: string;
}) {
  const dark = tone === "dark";
  return (
    <ol className={className}>
      {items.map((item, i) => (
        <Reveal as="li" key={item} delay={i * 0.05} y={14}>
          <div
            className={`flex items-baseline gap-6 border-t py-5 ${dark ? "border-line-inverse" : "border-line"}`}
          >
            <span
              className={`w-8 shrink-0 font-display text-[1rem] font-bold ${dark ? "text-lime" : "text-pine"}`}
            >
              {String(i + 1).padStart(2, "0")}
            </span>
            <span
              className={`text-[1.0625rem] leading-snug ${dark ? "text-white/90" : "text-ink"}`}
            >
              {item}
            </span>
          </div>
        </Reveal>
      ))}
    </ol>
  );
}

/** Section wrapper that sets surface colour and vertical rhythm. */
export function Section({
  children,
  tone = "paper",
  className = "",
  id,
}: {
  children: ReactNode;
  tone?: "paper" | "mist" | "white" | "ink" | "forest" | "pine";
  className?: string;
  id?: string;
}) {
  const surface = {
    paper: "bg-paper text-ink",
    mist: "bg-mist text-ink",
    white: "bg-white text-ink",
    ink: "bg-ink text-white",
    forest: "bg-forest text-white",
    pine: "bg-forest text-white",
  }[tone];
  return (
    <section
      id={id}
      className={`relative py-20 sm:py-24 lg:py-32 ${surface} ${className}`}
    >
      <div className="shell relative">{children}</div>
    </section>
  );
}

export { DrawRule };

/** Decorative background removed in the restrained design; kept as a no-op. */
export function Contours(_props: {
  className?: string;
  rings?: number;
  seed?: number;
}) {
  return null;
}
