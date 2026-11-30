"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export * from "@/components/site/fx";

const demos = [
  { href: "/demo/aurora", label: "1 · Aurora" },
  { href: "/demo/cinematic", label: "2 · Cinematic" },
  { href: "/demo/bento", label: "3 · Bento" },
];

/** Floating bar to switch between the demos (demo pages only). */
export function DemoSwitcher() {
  const pathname = usePathname();
  return (
    <nav aria-label="Design demos" className="fixed inset-x-0 bottom-4 z-[80] flex justify-center px-4">
      <div className="flex items-center gap-1 rounded-full border border-white/15 bg-[#06150e]/90 p-1.5 text-[0.875rem] text-white shadow-2xl backdrop-blur-md">
        <span className="hidden px-3 text-white/60 sm:inline">Design demos</span>
        {demos.map((d) => (
          <Link
            key={d.href}
            href={d.href}
            className={`rounded-full px-4 py-2 font-medium transition-colors ${pathname === d.href ? "bg-[#b6f23a] text-[#06210f]" : "hover:bg-white/10"}`}
          >
            {d.label}
          </Link>
        ))}
      </div>
    </nav>
  );
}
