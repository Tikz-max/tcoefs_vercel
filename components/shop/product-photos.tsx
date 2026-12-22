"use client";

import { useState } from "react";
import { ImageIcon } from "lucide-react";
import { SafeImage } from "@/components/site/safe-image";

/** The product's photographs: one large, the others as buttons below. */
export function ProductPhotos({ photos, name }: { photos: string[]; name: string }) {
  const [at, setAt] = useState(0);
  if (!photos.length)
    return (
      <div className="grid aspect-[4/3] place-items-center rounded-[8px] bg-cloud text-stone">
        <span className="flex flex-col items-center gap-2 text-[0.9rem]"><ImageIcon aria-hidden="true" className="size-9 opacity-50" /> Photograph to follow</span>
      </div>
    );
  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-[8px] bg-cloud">
        <SafeImage src={photos[at]} alt={photos.length > 1 ? `${name}, photograph ${at + 1} of ${photos.length}` : name} fill priority sizes="(min-width:1024px) 55vw, 100vw" className="object-cover" />
      </div>
      {photos.length > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-6">
          {photos.map((src, i) => (
            <li key={src}>
              <button type="button" onClick={() => setAt(i)} aria-label={`Show photograph ${i + 1}`} aria-pressed={i === at} className={`relative block aspect-square w-full overflow-hidden rounded-[6px] ring-2 ring-offset-2 transition-shadow ${i === at ? "ring-pine" : "ring-transparent hover:ring-line"}`}>
                <SafeImage src={src} alt="" fill sizes="110px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
