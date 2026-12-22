"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Check, X } from "lucide-react";
import { niceStep, pill } from "@/components/data/charts";
import { HOME_STATE, STATES, STATE_LAYERS, ZONES, fmtState, type StateLayer, type Zone } from "@/lib/data/nigeria-states";

const A = "#1a5fa8";
const B = "#c26b00";
const RATES = STATE_LAYERS.filter((l) => l.format === "pct");
const ASKED = STATE_LAYERS.filter((l) => l.format !== "count");
const NAME = Object.fromEntries(STATES.map((s) => [s.iso, s.name]));
const selectCls = "min-h-11 w-full rounded-[3px] border border-[#cfd5da] bg-white px-2.5 text-[0.9375rem] font-semibold";
const lower = (l: StateLayer) => l.short.replace(/^[A-Z](?=[a-z])/, (c) => c.toLowerCase());

const TOOLS = [
  ["compare", "Compare"],
  ["pattern", "Find a pattern"],
  ["quiz", "Quiz"],
] as const;

/** Three ways to play with the state figures. */
export function StateTools() {
  const [tool, setTool] = useState<(typeof TOOLS)[number][0]>("compare");
  return (
    <div className="rounded-[6px] border border-[#dde1e4] bg-white p-4 sm:p-6">
      <div role="tablist" aria-label="Tool" className="flex gap-5 overflow-x-auto border-b border-[#e1e4e7] sm:gap-7">
        {TOOLS.map(([k, name]) => (
          <button
            key={k}
            id={`tool-${k}`}
            role="tab"
            type="button"
            aria-selected={tool === k}
            aria-controls="tool-panel"
            onClick={() => setTool(k)}
            className={`-mb-px min-h-11 whitespace-nowrap border-b-[3px] text-[0.9375rem] font-semibold transition-colors ${tool === k ? "border-[#1a5fa8] text-[#1a5fa8]" : "border-transparent text-[#5c656d] hover:text-ink"}`}
          >
            {name}
          </button>
        ))}
      </div>
      <div id="tool-panel" role="tabpanel" aria-labelledby={`tool-${tool}`} className="pt-6">
        {tool === "compare" ? <Compare /> : tool === "pattern" ? <Pattern /> : <Quiz />}
      </div>
    </div>
  );
}

function Compare() {
  const [a, setA] = useState(HOME_STATE);
  const [b, setB] = useState("NG-LA");
  const sides = [
    { iso: a, set: setA, color: A, label: "First state" },
    { iso: b, set: setB, color: B, label: "Second state" },
  ];
  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2 sm:gap-8">
        {sides.map((s) => (
          <label key={s.label} className="block border-l-4 pl-3" style={{ borderColor: s.color }}>
            <span className="text-[0.8125rem] font-semibold text-[#4b535a]">{s.label}</span>
            <select value={s.iso} onChange={(e) => s.set(e.target.value)} className={`${selectCls} mt-1`}>
              {STATES.map((x) => (
                <option key={x.iso} value={x.iso}>{x.name}</option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <table className="mt-6 w-full text-[0.875rem] max-sm:block">
        <caption className="sr-only">{NAME[a]} and {NAME[b]} compared on {STATE_LAYERS.length} measures</caption>
        <thead className="max-sm:sr-only">
          <tr className="border-b border-[#dde1e4] text-left text-[#4b535a]">
            <th scope="col" className="py-2 pr-4 font-semibold">Measure</th>
            <th scope="col" className="w-28 px-2 py-2 text-right font-semibold">{NAME[a]}</th>
            <th scope="col" className="w-[42%] px-6 py-2 font-semibold">Among all states, lowest to highest</th>
            <th scope="col" className="w-28 py-2 pl-2 font-semibold">{NAME[b]}</th>
          </tr>
        </thead>
        <tbody className="max-sm:block">
          {STATE_LAYERS.map((l) => {
            const vals = Object.values(l.v);
            const lo = Math.min(...vals);
            const hi = Math.max(...vals);
            const X = (v: number) => `${((v - lo) / (hi - lo)) * 100}%`;
            const show = (iso: string) => (l.v[iso] == null ? "Not assessed" : fmtState(l, l.v[iso]));
            return (
              <tr key={l.id} className="border-b border-[#eceef0] max-sm:grid max-sm:grid-cols-2 max-sm:py-3">
                <th scope="row" className="py-3 pr-4 text-left font-semibold text-ink max-sm:col-span-2 max-sm:py-0">
                  {l.short} <span className="block text-[0.75rem] font-normal text-[#6b737b] max-sm:inline">{l.year}</span>
                </th>
                <td className="px-2 text-right font-semibold tabular-nums text-ink max-sm:order-2 max-sm:px-0 max-sm:text-left">
                  <span className="text-[0.75rem] font-normal text-[#4b535a] sm:hidden">{NAME[a]} </span>
                  {show(a)}
                </td>
                <td className="px-6 max-sm:order-1 max-sm:col-span-2 max-sm:px-2">
                  <div aria-hidden="true" className="relative h-9">
                    <span className="absolute inset-x-0 top-1/2 h-px bg-[#cfd5da]" />
                    {Object.entries(l.v).map(([iso, v]) => (iso === a || iso === b ? null : <span key={iso} className="absolute top-1/2 size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#c3cad0]" style={{ left: X(v) }} />))}
                    {sides.map((s) => l.v[s.iso] != null && <span key={s.label} className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-white transition-[left] duration-500 motion-reduce:transition-none" style={{ left: X(l.v[s.iso]), background: s.color }} />)}
                  </div>
                </td>
                <td className="pl-2 font-semibold tabular-nums text-ink max-sm:order-3 max-sm:text-right">
                  <span className="text-[0.75rem] font-normal text-[#4b535a] sm:hidden">{NAME[b]} </span>
                  {show(b)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Spearman's rank correlation, which one extreme state cannot distort. */
function rankCorrelation(pairs: [number, number][]) {
  const ranks = (v: number[]) => {
    const order = [...v].sort((p, q) => p - q);
    return v.map((x) => (order.indexOf(x) + order.lastIndexOf(x)) / 2);
  };
  const x = ranks(pairs.map((p) => p[0]));
  const y = ranks(pairs.map((p) => p[1]));
  const mean = (v: number[]) => v.reduce((s, n) => s + n, 0) / v.length;
  const mx = mean(x);
  const my = mean(y);
  let xy = 0;
  let xx = 0;
  let yy = 0;
  x.forEach((v, i) => {
    xy += (v - mx) * (y[i] - my);
    xx += (v - mx) ** 2;
    yy += (y[i] - my) ** 2;
  });
  return xy / Math.sqrt(xx * yy);
}

function Pattern() {
  const [xi, setX] = useState("mpi");
  const [yi, setY] = useState("stunting");
  const [zone, setZone] = useState<Zone | "all">("all");
  const [iso, setIso] = useState(HOME_STATE);
  const [hover, setHover] = useState<string | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const [w, setW] = useState(680);
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(240, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const lx = RATES.find((l) => l.id === xi)!;
  const ly = RATES.find((l) => l.id === yi)!;
  const pts = useMemo(() => STATES.filter((s) => lx.v[s.iso] != null && ly.v[s.iso] != null).map((s) => ({ s, x: lx.v[s.iso], y: ly.v[s.iso] })), [lx, ly]);
  const r = rankCorrelation(pts.map((p) => [p.x, p.y]));
  const H = Math.min(440, Math.max(320, w * 0.62));
  const M = { top: 14, right: 16, bottom: 46, left: 56 };
  const axis = (v: number[], ticks: number) => {
    const step = niceStep(Math.max(...v), ticks);
    const hi = Math.ceil(Math.max(...v) / step) * step;
    return { hi, ticks: Array.from({ length: Math.round(hi / step) + 1 }, (_, i) => i * step) };
  };
  const ax = axis(pts.map((p) => p.x), w < 480 ? 4 : 6);
  const ay = axis(pts.map((p) => p.y), 5);
  const X = (v: number) => M.left + (v / ax.hi) * (w - M.left - M.right);
  const Y = (v: number) => H - M.bottom - (v / ay.hi) * (H - M.top - M.bottom);
  const cur = pts.find((p) => p.s.iso === (hover ?? iso));
  const near = (e: React.PointerEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    const d = (p: (typeof pts)[number]) => Math.hypot(X(p.x) - (e.clientX - b.left), Y(p.y) - (e.clientY - b.top));
    const n = pts.reduce((m, p) => (d(p) < d(m) ? p : m), pts[0]);
    return d(n) < 36 ? n.s.iso : null;
  };
  const strength = Math.abs(r);
  const reading =
    xi === yi
      ? "Pick two different measures."
      : strength < 0.3
        ? `There is no clear link between ${lower(lx)} and ${lower(ly)} across the states.`
        : `States with more ${lower(lx)} ${strength > 0.7 ? "nearly always" : "tend to"} have ${r > 0 ? "more" : "less"} ${lower(ly)}.`;

  return (
    <div className="grid gap-6 lg:grid-cols-[18rem_minmax(0,1fr)] lg:gap-10">
      <div className="space-y-4">
        <label className="block">
          <span className="text-[0.8125rem] font-semibold text-[#4b535a]">Across</span>
          <select value={xi} onChange={(e) => setX(e.target.value)} className={`${selectCls} mt-1`}>
            {RATES.map((l) => <option key={l.id} value={l.id}>{l.short}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="text-[0.8125rem] font-semibold text-[#4b535a]">Upwards</span>
          <select value={yi} onChange={(e) => setY(e.target.value)} className={`${selectCls} mt-1`}>
            {RATES.map((l) => <option key={l.id} value={l.id}>{l.short}</option>)}
          </select>
        </label>
        <label className="block">
          <span className="text-[0.8125rem] font-semibold text-[#4b535a]">Pick out a zone</span>
          <select value={zone} onChange={(e) => setZone(e.target.value as Zone | "all")} className={`${selectCls} mt-1`}>
            <option value="all">All states</option>
            {ZONES.map((z) => <option key={z}>{z}</option>)}
          </select>
        </label>
        <div aria-live="polite" className="border-t border-[#e6e9ec] pt-4">
          <p className="text-[1.0625rem] font-semibold leading-snug text-ink">{reading}</p>
          {xi !== yi && (
            <p className="mt-2 text-[0.8125rem] leading-relaxed text-[#4b535a]">
              Rank correlation {r.toFixed(2)}, where 1 is a perfect match and 0 is none. A link does not show that one causes the other.
            </p>
          )}
        </div>
      </div>
      <div ref={wrap} className="relative min-w-0 select-none">
        <svg
          width={w}
          height={H}
          role="img"
          aria-label={`Scatter chart of ${lower(lx)} against ${lower(ly)} in ${pts.length} states. ${reading}`}
          className="block cursor-pointer touch-pan-y"
          onPointerMove={(e) => e.pointerType === "mouse" && setHover(near(e))}
          onPointerLeave={() => setHover(null)}
          onClick={(e) => {
            const n = near(e as unknown as React.PointerEvent<SVGSVGElement>);
            if (n) setIso(n);
          }}
        >
          {ay.ticks.map((t) => (
            <g key={t}>
              <line x1={M.left} x2={w - M.right} y1={Y(t)} y2={Y(t)} stroke={t ? "#dfe3e6" : "#aeb5bb"} strokeDasharray={t ? "3 3" : undefined} />
              <text x={M.left - 8} y={Y(t)} dy="0.32em" textAnchor="end" fontSize={11} fill="#6b737b">{t}%</text>
            </g>
          ))}
          {ax.ticks.map((t) => (
            <text key={t} x={X(t)} y={H - M.bottom + 18} textAnchor="middle" fontSize={11} fill="#6b737b">{t}%</text>
          ))}
          <text x={(M.left + w - M.right) / 2} y={H - 6} textAnchor="middle" fontSize={12} fontWeight={600} fill="#3b434a">{lx.short}, {lx.year}</text>
          <text transform={`translate(10 ${(H - M.bottom + M.top) / 2}) rotate(-90)`} textAnchor="middle" fontSize={12} fontWeight={600} fill="#3b434a">{ly.short}, {ly.year}</text>
          {pts.map((p) => (
            <circle key={p.s.iso} cx={X(p.x)} cy={Y(p.y)} r={5.5} fill={zone === "all" || p.s.zone === zone ? A : "#cdd3d8"} fillOpacity={0.85} stroke="#fff" strokeWidth={1.5} />
          ))}
          {cur && <circle cx={X(cur.x)} cy={Y(cur.y)} r={8} fill={A} stroke="#14201a" strokeWidth={2} />}
        </svg>
        {cur && (
          <div
            className="pointer-events-none absolute z-10 whitespace-nowrap rounded-[3px] bg-[#23282c] px-3 py-2 text-[0.8125rem] text-white"
            style={{ left: X(cur.x), top: Y(cur.y) > 90 ? Y(cur.y) - 14 : Y(cur.y) + 14, transform: `translate(${X(cur.x) > w - 110 ? "-92%" : X(cur.x) < 110 ? "-8%" : "-50%"}, ${Y(cur.y) > 90 ? "-100%" : "0"})` }}
          >
            <p className="font-semibold">{cur.s.name}</p>
            <p className="tabular-nums text-[#dfe4e8]">{lx.short} {fmtState(lx, cur.x)}</p>
            {xi !== yi && <p className="tabular-nums text-[#dfe4e8]">{ly.short} {fmtState(ly, cur.y)}</p>}
          </div>
        )}
      </div>
    </div>
  );
}

type Round = { layer: StateLayer; a: string; b: string };
const ROUNDS = 10;
const any = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

/** Two states far enough apart that survey error does not decide the answer. */
function deal(used: Set<string>): Round {
  for (let i = 0; i < 500; i++) {
    const layer = any(ASKED);
    const a = any(STATES).iso;
    const b = any(STATES).iso;
    const key = [layer.id, ...[a, b].sort()].join();
    const gap = Math.abs((layer.v[a] ?? NaN) - (layer.v[b] ?? NaN));
    const spread = Math.max(...Object.values(layer.v)) - Math.min(...Object.values(layer.v));
    if (a !== b && gap > spread * 0.2 && !used.has(key)) {
      used.add(key);
      return { layer, a, b };
    }
  }
  return { layer: RATES[0], a: "NG-LA", b: "NG-KN" };
}

function Quiz() {
  const used = useRef(new Set<string>());
  const [round, setRound] = useState<Round | null>(null);
  const [n, setN] = useState(0);
  const [score, setScore] = useState(0);
  const [said, setSaid] = useState<string | null>(null);
  const next = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (said) next.current?.focus({ preventScroll: true });
  }, [said]);

  const go = "inline-flex min-h-11 items-center gap-2 rounded-[3px] bg-[#1a5fa8] px-5 text-[0.9375rem] font-semibold text-white transition-colors hover:bg-[#174a87]";
  const begin = () => {
    used.current.clear();
    setRound(deal(used.current));
    setN(1);
    setScore(0);
    setSaid(null);
  };
  if (!round || n > ROUNDS) {
    const done = n > ROUNDS;
    return (
      <div className="py-4">
        <p className="text-[1.25rem] font-semibold leading-snug text-ink">{done ? `You got ${score} of ${ROUNDS} right.` : "How well do you know Nigeria's states?"}</p>
        <p className="mt-2 max-w-xl text-[0.9375rem] leading-relaxed text-[#4b535a]">
          {done ? "Every answer comes from the same figures as the map above. Play again for new questions." : "Ten questions. Each names two states and a measure; pick the state with the higher figure."}
        </p>
        <button type="button" onClick={begin} className={`${go} mt-5`}>
          {done ? "Play again" : "Start"} <ArrowRight aria-hidden="true" className="size-4" />
        </button>
      </div>
    );
  }
  const { layer, a, b } = round;
  const right = layer.v[a] > layer.v[b] ? a : b;
  const max = Math.max(...Object.values(layer.v));
  return (
    <div>
      <div className="flex justify-between gap-4 text-[0.8125rem] font-semibold tabular-nums text-[#4b535a]">
        <p>Question {n} of {ROUNDS}</p>
        <p>Score {score}</p>
      </div>
      <p className="mt-3 text-[1.25rem] font-semibold leading-snug text-ink">Which state has the higher figure for {lower(layer)}?</p>
      <p className="mt-1 text-[0.875rem] text-[#4b535a]">{layer.title}, {layer.year}</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {[a, b].map((iso) => {
          const good = iso === right;
          return (
            <button
              key={iso}
              type="button"
              disabled={!!said}
              onClick={() => {
                setSaid(iso);
                if (good) setScore(score + 1);
              }}
              className={`min-h-[6.5rem] rounded-[4px] border-2 p-4 text-left transition-colors ${!said ? "border-[#cfd5da] hover:border-[#1a5fa8] hover:bg-[#f3f7fb]" : good ? "border-[#1a5fa8] bg-[#eaf1f9]" : "border-[#dde1e4] bg-[#f6f7f8]"}`}
            >
              <span className="block text-[1.125rem] font-semibold text-ink">{NAME[iso]}</span>
              {said ? (
                <>
                  <span className="mt-1 block text-[1.5rem] font-semibold leading-tight tabular-nums text-ink">{fmtState(layer, layer.v[iso])}</span>
                  <span aria-hidden="true" className="mt-2 block h-2 rounded-r-[4px]" style={{ width: `${(layer.v[iso] / max) * 100}%`, background: good ? A : "#a9b2b9" }} />
                </>
              ) : (
                <span className="mt-1 block text-[0.8125rem] text-[#6b737b]">{STATES.find((s) => s.iso === iso)!.zone}</span>
              )}
            </button>
          );
        })}
      </div>
      <div aria-live="polite" className="mt-5 flex min-h-11 flex-wrap items-center justify-between gap-4">
        {said && (
          <>
            <p className="flex items-center gap-2 text-[0.9375rem] font-semibold text-ink">
              {said === right ? <Check aria-hidden="true" className="size-5 text-[#0a6b3e]" /> : <X aria-hidden="true" className="size-5 text-[#b02824]" />}
              {said === right ? "Right." : `Not this time: it is ${NAME[right]}.`}
            </p>
            <button
              ref={next}
              type="button"
              onClick={() => {
                setSaid(null);
                setN(n + 1);
                if (n < ROUNDS) setRound(deal(used.current));
              }}
              className={go}
            >
              {n === ROUNDS ? "See your score" : "Next"} <ArrowRight aria-hidden="true" className="size-4" />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
