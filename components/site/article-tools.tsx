"use client";

import { useState } from "react";
import { Check, Copy, Download } from "lucide-react";
import { apa, bibtex, ris, slugOf, type PublicationRecord } from "@/lib/publications/shared";

/** Citation in APA or BibTeX, copy, and RIS download for reference managers. */
export function CiteTools({ p }: { p: PublicationRecord }) {
  const [format, setFormat] = useState<"apa" | "bibtex">("apa");
  const [copied, setCopied] = useState(false);
  const text = format === "apa" ? apa(p) : bibtex(p);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt("Copy this citation", text);
    }
  };
  const download = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([ris(p)], { type: "application/x-research-info-systems" }));
    a.download = `${slugOf(p)}.ris`;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  return (
    <div className="rounded-md border border-line bg-[#fbfaf6] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div role="tablist" aria-label="Citation format" className="flex gap-1">
          {(["apa", "bibtex"] as const).map((f) => (
            <button key={f} role="tab" aria-selected={format === f} onClick={() => setFormat(f)} className={`rounded px-3 py-1 text-[0.82rem] font-semibold ${format === f ? "bg-forest text-white" : "text-stone hover:text-ink"}`}>
              {f === "apa" ? "APA" : "BibTeX"}
            </button>
          ))}
        </div>
        <div className="flex gap-1.5">
          <button onClick={copy} className="inline-flex items-center gap-1.5 rounded border border-line bg-white px-3 py-1.5 text-[0.82rem] font-semibold text-ink">
            {copied ? <Check className="size-3.5 text-pine" /> : <Copy className="size-3.5" />} {copied ? "Copied" : "Copy"}
          </button>
          <button onClick={download} className="inline-flex items-center gap-1.5 rounded border border-line bg-white px-3 py-1.5 text-[0.82rem] font-semibold text-ink" title="For EndNote, Zotero and Mendeley">
            <Download className="size-3.5" /> RIS
          </button>
        </div>
      </div>
      <pre className="mt-3 whitespace-pre-wrap break-words font-sans text-[0.9rem] leading-relaxed text-ink">{text}</pre>
    </div>
  );
}
