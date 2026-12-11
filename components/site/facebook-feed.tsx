"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { FACEBOOK_PAGE_URL } from "@/lib/site";
import { MediaGate } from "@/components/site/consent";

/**
 * The Centre's Facebook timeline (Facebook's official Page plugin). It loads
 * only when scrolled near, sizes itself to its column (Facebook allows
 * 180 to 500px wide), and always offers a direct link in case Facebook is
 * blocked by the visitor's browser or network.
 */
export function FacebookFeed({ height = 900 }: { height?: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => setWidth(Math.max(180, Math.min(500, Math.floor(el.clientWidth))));
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setNear(true);
        io.disconnect();
      }
    }, { rootMargin: "400px" });
    io.observe(el);
    return () => {
      ro.disconnect();
      io.disconnect();
    };
  }, []);

  const src =
    `https://www.facebook.com/plugins/page.php?href=${encodeURIComponent(FACEBOOK_PAGE_URL)}` +
    `&tabs=timeline&width=${width}&height=${height}&small_header=false&adapt_container_width=true&hide_cover=false&show_facepile=false`;

  return (
    <div ref={box} className="w-full">
      <div className="mx-auto overflow-hidden rounded-[6px] bg-white ring-1 ring-black/[0.06]" style={{ maxWidth: 500, height }}>
        <MediaGate service="Facebook" link={FACEBOOK_PAGE_URL} linkLabel="Open on Facebook" className="h-full">
        {near && width > 0 ? (
          <iframe
            key={width}
            title="TCoEFS on Facebook"
            src={src}
            width={width}
            height={height}
            className="block w-full border-0"
            style={{ height }}
            loading="lazy"
            allow="encrypted-media; clipboard-write; picture-in-picture; web-share"
          />
        ) : (
          <div className="grid h-full place-items-center text-[0.95rem] text-stone">Loading Facebook posts…</div>
        )}
        </MediaGate>
      </div>
      <a
        href={FACEBOOK_PAGE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="mx-auto mt-3 flex max-w-[500px] items-center justify-center gap-1.5 text-[0.9rem] font-semibold text-pine underline-offset-4 hover:underline"
      >
        Open the page on Facebook <ArrowUpRight className="size-4" />
      </a>
    </div>
  );
}
