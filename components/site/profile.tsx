import Image from "next/image";
import type { TeamProfile } from "@/lib/data/leadership";

export function initialsOf(name: string) {
  return name
    .replace(/^(Assoc\.\s*Prof\.|Prof\.|Dr\.|Mr\.|Mrs\.|Ms\.)\s+/i, "")
    .split(" ")
    .filter(Boolean)
    .filter((part, i, all) => i === 0 || i === all.length - 1)
    .map((part) => part[0])
    .join("");
}

/**
 * Portrait with an initials fallback when no photograph is on file.
 * `tone="mono"` renders the photo in black and white (colour returns when the
 * surrounding `.group` is hovered or focused) so photographs taken against
 * very different backgrounds sit together as one set.
 */
export function Portrait({
  profile,
  priority = false,
  sizes = "(min-width: 1024px) 25vw, 50vw",
  className = "",
  tone = "colour",
}: {
  profile: TeamProfile;
  priority?: boolean;
  sizes?: string;
  className?: string;
  tone?: "colour" | "mono";
}) {
  if (profile.image) {
    const mono =
      tone === "mono"
        ? "grayscale-[0.92] contrast-[1.04] transition-[filter] duration-500 group-hover:grayscale-0 group-focus-visible:grayscale-0 motion-reduce:transition-none"
        : "";
    return (
      <Image
        src={profile.image}
        alt={profile.name}
        fill
        priority={priority}
        sizes={sizes}
        className={`object-cover ${mono} ${className}`}
        style={{ objectPosition: profile.imagePosition ?? "center top" }}
      />
    );
  }

  return (
    <div
      className="absolute inset-0 grid place-items-center bg-[#dfe3dc]"
      role="img"
      aria-label={`${profile.name} (no photograph yet)`}
    >
      <span className="display text-[clamp(2rem,4vw,3.25rem)] text-[#8f9a91]">
        {initialsOf(profile.name)}
      </span>
    </div>
  );
}
