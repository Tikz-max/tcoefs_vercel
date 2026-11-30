"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight, Search, X } from "lucide-react";
import { Portrait } from "@/components/site/profile";
import { Stagger } from "@/components/site/motion";
import type { TeamProfile } from "@/lib/data/leadership";

export function TeamCard({ profile }: { profile: TeamProfile }) {
  return (
    <Link href={`/about/leadership/${profile.slug}`} className="group block h-full">
      <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-mist">
        <div className="absolute inset-0 transition-transform duration-500 ease-expo group-hover:scale-[1.03]">
          <Portrait profile={profile} />
        </div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        <span className="absolute bottom-4 right-4 grid size-11 translate-y-3 place-items-center rounded-full bg-wheat text-ink opacity-0 transition-all duration-500 ease-expo group-hover:translate-y-0 group-hover:opacity-100">
          <ArrowUpRight className="size-[1.125rem]" />
        </span>
      </div>
      <h3 className="mt-4 text-[1.0625rem] font-semibold leading-snug text-ink group-hover:text-pine">
        {profile.name}
      </h3>
      {profile.group !== "Scientific Team" && profile.role && (
        <p className="mt-1 text-[0.875rem] font-medium leading-snug text-pine">
          {profile.role}
        </p>
      )}
      <p className="mt-1.5 text-[0.875rem] leading-snug text-stone">
        {profile.specialization}
      </p>
      <span className="mt-3 inline-flex min-h-8 items-center gap-1.5 text-[0.875rem] font-semibold text-pine">
        View profile
        <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5" />
      </span>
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

/** Grid of team cards with a search box (name, discipline, interests). */
export function TeamDirectory({
  profiles,
  searchable = true,
  label = "team members",
}: {
  profiles: TeamProfile[];
  searchable?: boolean;
  label?: string;
}) {
  const [query, setQuery] = useState("");
  const index = useMemo(
    () => profiles.map((p) => ({ profile: p, text: haystack(p) })),
    [profiles],
  );
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const shown = terms.length
    ? index.filter(({ text }) => terms.every((t) => text.includes(t))).map((i) => i.profile)
    : profiles;

  return (
    <div className="mt-12">
      {searchable && profiles.length > 6 && (
        <div className="mb-10 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="relative block w-full sm:max-w-md">
            <span className="sr-only">Search {label}</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-stone" />
            <input
              type="text"
              role="searchbox"
              enterKeyHint="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, discipline or research interest"
              className="h-12 w-full rounded-md border border-ink/20 bg-paper pl-11 pr-11 text-[0.9375rem] text-ink placeholder:text-stone focus:border-pine focus:outline-none focus:ring-2 focus:ring-pine/25"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2 top-1/2 grid size-9 -translate-y-1/2 place-items-center rounded text-stone hover:text-ink"
              >
                <X className="size-4" />
              </button>
            )}
          </label>
          <p className="text-[0.875rem] text-stone" aria-live="polite">
            {terms.length
              ? `${shown.length} of ${profiles.length} ${label}`
              : `${profiles.length} ${label}`}
          </p>
        </div>
      )}

      {shown.length === 0 ? (
        <p className="rounded-lg border border-line p-8 text-center text-stone">
          No {label} match &ldquo;{query}&rdquo;.
        </p>
      ) : (
        <Stagger
          key={terms.join(" ")}
          gap={0.05}
          className="grid grid-cols-2 gap-x-5 gap-y-12 md:grid-cols-3 lg:grid-cols-4 lg:gap-x-8"
        >
          {shown.map((profile) => (
            <TeamCard key={profile.slug} profile={profile} />
          ))}
        </Stagger>
      )}
    </div>
  );
}
