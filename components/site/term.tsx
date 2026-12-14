"use client";

import Link from "next/link";
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { glossaryById } from "@/lib/content/glossary";

const W = 300;

/**
 * A word with a dotted underline that shows its glossary definition: on
 * hover with a mouse, and on tap or Enter elsewhere. Esc or a tap outside
 * closes it.
 */
export function Term({ id, children, className = "" }: { id: string; children?: ReactNode; className?: string }) {
  const entry = glossaryById(id);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ left: number; top: number; above: boolean } | null>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const pop = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const tipId = useId();

  const place = () => {
    const r = btn.current?.getBoundingClientRect();
    if (!r) return;
    const vw = document.documentElement.clientWidth;
    const width = Math.min(W, vw - 24);
    const left = Math.max(12, Math.min(r.left + r.width / 2 - width / 2, vw - width - 12));
    const above = r.bottom + 190 > window.innerHeight && r.top > 200;
    setPos({ left, top: above ? r.top - 8 : r.bottom + 8, above });
  };

  useLayoutEffect(() => {
    if (open) place();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      const t = e.target as Node;
      if (btn.current?.contains(t) || pop.current?.contains(t)) return;
      setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btn.current?.focus();
      }
    };
    const hide = () => setOpen(false);
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", key);
    window.addEventListener("scroll", hide, { passive: true });
    window.addEventListener("resize", hide);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", key);
      window.removeEventListener("scroll", hide);
      window.removeEventListener("resize", hide);
    };
  }, [open]);

  if (!entry) return <>{children}</>;

  const hover = (on: boolean) => (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(on), on ? 250 : 200);
  };

  return (
    <>
      <button
        ref={btn}
        type="button"
        aria-expanded={open}
        aria-describedby={open ? tipId : undefined}
        onClick={() => setOpen((v) => !v)}
        onPointerEnter={hover(true)}
        onPointerLeave={hover(false)}
        className={`inline cursor-help border-0 bg-transparent p-0 text-left font-[inherit] text-inherit underline decoration-current/50 decoration-dotted decoration-[1.5px] underline-offset-[3px] hover:decoration-current ${className}`}
      >
        {children ?? entry.term}
      </button>
      {open &&
        pos &&
        createPortal(
          <span
            ref={pop}
            id={tipId}
            role="tooltip"
            onPointerEnter={hover(true)}
            onPointerLeave={hover(false)}
            style={{
              left: pos.left,
              top: pos.top,
              width: Math.min(W, document.documentElement.clientWidth - 24),
              transform: pos.above ? "translateY(-100%)" : undefined,
            }}
            className="fixed z-[70] block rounded-[8px] border border-line bg-white p-4 text-left text-[0.875rem] font-normal normal-case leading-relaxed tracking-normal text-ink shadow-[0_18px_40px_-16px_rgba(11,42,28,0.35)]"
          >
            <span className="block text-[0.9375rem] font-bold text-forest">{entry.term}</span>
            <span className="mt-1.5 block">{entry.short}</span>
            <Link
              href={`/learn/glossary#${entry.id}`}
              className="mt-2.5 inline-block text-[0.8125rem] font-semibold text-leaf hover:underline"
            >
              More in the glossary
            </Link>
          </span>,
          document.body,
        )}
    </>
  );
}
