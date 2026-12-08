import { formatValue, latest, suffix, type Indicator } from "@/lib/data/food-security";

/**
 * A row of headline figures for Nigeria, each with the world figure for the
 * same measure and a pair of thin bars so the gap reads at a glance.
 */
export function HeadlineStats({
  indicators,
  ids,
  tone = "light",
}: {
  indicators: Indicator[];
  ids: string[];
  tone?: "light" | "dark";
}) {
  const dark = tone === "dark";
  const items = ids
    .map((id) => indicators.find((i) => i.id === id))
    .filter((i): i is Indicator => !!i && !!latest(i.series.NGA));
  return (
    <ul className={`grid gap-px overflow-hidden rounded-[20px] sm:grid-cols-2 lg:grid-cols-4 ${dark ? "bg-white/15" : "bg-line"}`}>
      {items.map((ind) => {
        const ng = latest(ind.series.NGA)!;
        const wd = latest(ind.series.WLD);
        const max = Math.max(ng[1], wd?.[1] ?? 0) || 1;
        const pct = ind.format === "pct";
        return (
          <li key={ind.id} className={`flex flex-col p-6 sm:p-7 ${dark ? "bg-forest text-white" : "bg-white text-ink"}`}>
            <p className={`text-[0.9rem] font-semibold ${dark ? "text-white/75" : "text-stone"}`}>{ind.title}</p>
            <p className="mt-4 font-display text-[clamp(2.6rem,4vw,3.4rem)] font-bold leading-none tracking-[-0.03em] tabular-nums">
              {formatValue(ng[1], ind.format)}
              <span className="text-[0.55em]">{suffix(ind.format)}</span>
            </p>
            <p className={`mt-2 text-[0.85rem] ${dark ? "text-white/65" : "text-stone"}`}>
              Nigeria, {ng[0]}
            </p>
            {pct && wd && (
              <div className="mt-6 space-y-2 text-[0.8rem]" aria-hidden="true">
                {[
                  { name: "Nigeria", v: ng[1], color: "#0a7a46" },
                  { name: "World", v: wd[1], color: "#5b5fc7" },
                ].map((b) => (
                  <div key={b.name} className="grid grid-cols-[4.2rem_1fr_3rem] items-center gap-2">
                    <span className={dark ? "text-white/70" : "text-stone"}>{b.name}</span>
                    <span className={`h-2 rounded-full ${dark ? "bg-white/10" : "bg-mist"}`}>
                      <span
                        className="block h-2 rounded-full"
                        style={{ width: `${Math.max(2, (b.v / max) * 100)}%`, background: dark && b.name === "Nigeria" ? "#c8f56a" : b.color }}
                      />
                    </span>
                    <span className={`text-right font-semibold tabular-nums ${dark ? "text-white" : "text-ink"}`}>
                      {formatValue(b.v, ind.format)}%
                    </span>
                  </div>
                ))}
              </div>
            )}
            {wd && <p className="sr-only">{`World: ${formatValue(wd[1], ind.format)}${suffix(ind.format)} in ${wd[0]}.`}</p>}
          </li>
        );
      })}
    </ul>
  );
}
