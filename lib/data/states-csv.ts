import { SOURCES, STATES, STATE_LAYERS } from "./nigeria-states";

export const STATES_CSV_PATH = "/data/nigeria-states.csv";
const PREV = STATE_LAYERS.filter((l) => l.prev);
const NEXT = STATE_LAYERS.filter((l) => l.next);

/** Every state figure on /data as CSV, with its sources below the table. */
export function statesCsv() {
  const cell = (c: string | number) => (typeof c === "string" && /[",]/.test(c) ? `"${c.replace(/"/g, '""')}"` : String(c));
  const rows: (string | number)[][] = [
    ["State", "ISO code", "Zone", ...STATE_LAYERS.map((l) => `${l.title} (${l.unit}, ${l.year})`), ...PREV.map((l) => `${l.title} (${l.unit}, ${l.prev!.year})`), ...NEXT.map((l) => `${l.title} (${l.unit}, projected ${l.next!.year})`)],
    ...STATES.map((s) => [s.name, s.iso, s.zone, ...STATE_LAYERS.map((l) => l.v[s.iso] ?? ""), ...PREV.map((l) => l.prev!.v[s.iso] ?? ""), ...NEXT.map((l) => l.next!.v[s.iso] ?? "")]),
  ];
  const notes = [
    ...Object.values(SOURCES).map((x) => `Source: ${x.name}. ${x.cite}`),
    "Compiled by TCoEFS, University of Jos: https://www.tcoefs-unijos.org/data",
  ];
  return `${rows.map((r) => r.map(cell).join(",")).join("\n")}\n\n${notes.map((n) => `"${n.replace(/"/g, "'")}"`).join("\n")}\n`;
}
