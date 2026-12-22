import { HUNGER_TREND, HUNGER_TREND_HREF, SOURCES, layerById } from "@/lib/data/nigeria-states";

const million = (v: number) => (v / 1e6).toFixed(1);

/** The national count behind the hunger map: now, next season and the years before. */
export function HungerNow() {
  const l = layerById("hunger-people")!;
  const now = Object.values(l.v).reduce((s, v) => s + v, 0);
  const max = Math.max(...HUNGER_TREND.map((p) => p[1]));
  const [nextYear, next] = HUNGER_TREND[HUNGER_TREND.length - 1];
  return (
    <div className="mt-6 grid gap-8 rounded-[6px] border border-[#dde1e4] bg-white p-4 sm:p-6 lg:grid-cols-2 lg:gap-12">
      <div>
        <h3 className="text-[1.0625rem] font-semibold leading-snug text-ink">People in food crisis, {l.year}</h3>
        <p className="mt-4 font-display text-[3rem] font-bold leading-none tabular-nums text-ink sm:text-[3.5rem]">
          {million(now)} <span className="text-[1.5rem] font-semibold">million</span>
        </p>
        <p className="mt-3 max-w-md text-[1rem] leading-relaxed text-[#2b3238]">
          people in 26 states and the FCT cannot meet their food needs without skipping meals or selling what they live by. That is
          projected to reach <strong>{million(next)} million</strong> in {l.next!.year}, when food stocks run lowest.
        </p>
      </div>
      <figure className="flex flex-col">
        <figcaption>
          <span className="block text-[0.9375rem] font-semibold text-ink">People projected to be in food crisis, June to August</span>
          <span className="mt-0.5 block text-[0.8125rem] text-[#4b535a]">Millions, in the 26 or 27 states assessed each year and the FCT</span>
        </figcaption>
        <ul className="mt-4 flex flex-1 items-end gap-3 border-b border-[#aeb5bb] sm:gap-5">
          {HUNGER_TREND.map(([yr, v]) => (
            <li key={yr} className="flex-1 text-center">
              <span className="sr-only">{yr}: </span>
              <span className={`text-[0.875rem] tabular-nums ${yr === nextYear ? "font-bold text-ink" : "text-[#4b535a]"}`}>{million(v)}</span>
              <span aria-hidden="true" className="mx-auto mt-1 block w-full max-w-14 rounded-t-[4px]" style={{ height: `${(v / max) * 150}px`, background: yr === nextYear ? "#1a5fa8" : "#a7c4e2" }} />
            </li>
          ))}
        </ul>
        <div aria-hidden="true" className="mt-1.5 flex gap-3 text-[0.75rem] tabular-nums text-[#4b535a] sm:gap-5">
          {HUNGER_TREND.map(([yr]) => (
            <span key={yr} className="flex-1 text-center">{yr}</span>
          ))}
        </div>
      </figure>
      <p className="border-t border-[#e6e9ec] pt-3 text-[0.75rem] leading-relaxed text-[#6b737b] lg:col-span-2">
        Source:{" "}
        <a href={SOURCES.ch.href} target="_blank" rel="noopener noreferrer" className="text-[#1a5fa8] underline underline-offset-2">Cadre Harmonisé, October 2026</a>
        {" "}and{" "}
        <a href={HUNGER_TREND_HREF} target="_blank" rel="noopener noreferrer" className="text-[#1a5fa8] underline underline-offset-2">earlier rounds on the Humanitarian Data Exchange</a>
        . The figure for {nextYear} may be revised in the March {nextYear} round.
      </p>
    </div>
  );
}
