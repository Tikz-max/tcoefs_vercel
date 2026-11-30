"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { Search, X } from "lucide-react";
import { Portrait } from "@/components/site/profile";
import type { TeamProfile } from "@/lib/data/leadership";

/** One person in a team grid. The whole card is the link. */
export function TeamCard({
  profile,
  showRole = false,
}: {
  profile: TeamProfile;
  showRole?: boolean;
}) {
  return (
    <Link
      href={`/about/leadership/${profile.slug}`}
      className="group block rounded-md outline-offset-4 focus-visible:outline-2 focus-visible:outline-pine"
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-[#dfe3dc]">
        <Portrait
          profile={profile}
          tone="mono"
          sizes="(min-width: 1280px) 18vw, (min-width: 1024px) 23vw, (min-width: 640px) 31vw, 48vw"
          className="transition-transform duration-700 ease-soft group-hover:scale-[1.025] motion-reduce:transition-none"
        />
      </div>
      <h3 className="mt-3.5 font-display text-[1.0625rem] font-medium leading-snug tracking-[-0.005em] text-ink decoration-pine/40 underline-offset-[0.2em] group-hover:underline sm:text-[1.125rem]">
        {profile.name}
      </h3>
      {showRole && profile.role && (
        <p className="mt-1 text-[0.8125rem] font-medium leading-snug text-pine sm:text-[0.875rem]">
          {profile.role}
        </p>
      )}
      <p className="mt-1 text-[0.8125rem] leading-snug text-stone sm:text-[0.875rem]">
        {profile.specialization}
      </p>
    </Link>
  );
}

const haystack = (p: TeamProfile) =>
  [
    p.name,
    p.role,
    p.roleAtCentre,
    p.specialization,
    ...(p.researchInterests ?? []),
    ...(p.qualifications ?? []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

/** Section heading on the left, search on the right, then the grid. */
export function TeamDirectory({
  profiles,
  heading,
  searchable = true,
  showRole = false,
  label = "people",
}: {
  profiles: TeamProfile[];
  heading?: ReactNode;
  searchable?: boolean;
  showRole?: boolean;
  label?: string;
}) {
  const [query, setQuery] = useState("");
  // People with a photograph first (keeping the admin's order within each
  // part), so placeholder tiles do not break up the grid.
  const ordered = useMemo(
    () => [...profiles.filter((p) => p.image), ...profiles.filter((p) => !p.image)],
    [profiles],
  );
  const index = useMemo(
    () => ordered.map((p) => ({ profile: p, text: haystack(p) })),
    [ordered],
  );
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const shown = terms.length
    ? index.filter(({ text }) => terms.every((t) => text.includes(t))).map((i) => i.profile)
    : ordered;
  const withSearch = searchable && profiles.length > 6;

  return (
    <div>
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">{heading}</div>
        {withSearch && (
          <div className="w-full md:max-w-sm">
            <label className="relative block">
              <span className="sr-only">Search {label}</span>
              <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-stone" />
              <input
                type="text"
                role="searchbox"
                enterKeyHint="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name or expertise"
                className="h-11 w-full rounded-md border border-[#c6cdc4] bg-white pl-10 pr-10 text-[0.9375rem] text-ink placeholder:text-stone/80 focus:border-pine focus:outline-none focus:ring-2 focus:ring-pine/20"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear search"
                  className="absolute right-1 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded text-stone hover:text-ink"
                >
                  <X className="size-4" />
                </button>
              )}
            </label>
            <p className="mt-2 text-[0.8125rem] text-stone" aria-live="polite">
              {terms.length
                ? `${shown.length} of ${profiles.length} ${label} match`
                : `${profiles.length} ${label}`}
            </p>
          </div>
        )}
      </div>

      {shown.length === 0 ? (
        <p className="mt-10 rounded-md border border-line bg-white p-8 text-center text-stone">
          Nobody matches &ldquo;{query}&rdquo;. Try a discipline such as
          &ldquo;economics&rdquo; or &ldquo;animal&rdquo;.
        </p>
      ) : (
        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-9 sm:grid-cols-3 sm:gap-x-6 sm:gap-y-11 lg:grid-cols-4 xl:grid-cols-5">
          {shown.map((profile) => (
            <li key={profile.slug}>
              <TeamCard profile={profile} showRole={showRole} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
