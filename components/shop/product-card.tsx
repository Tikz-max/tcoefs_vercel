import Link from "next/link";
import { ImageIcon } from "lucide-react";
import { SafeImage } from "@/components/site/safe-image";
import { AVAILABILITY_LABEL, priceLabel, type Availability, type Product } from "@/lib/content/shop";

const TONE: Record<Availability, string> = {
  available: "bg-lime text-ink",
  coming_soon: "bg-white text-wheat-deep ring-1 ring-wheat-deep/30",
  sold_out: "bg-ink text-white",
};

export function AvailabilityBadge({ status, className = "" }: { status: Availability; className?: string }) {
  return <span className={`inline-block rounded-full px-3 py-1 text-[0.82rem] font-semibold ${TONE[status]} ${className}`}>{AVAILABILITY_LABEL[status]}</span>;
}

export function ProductCard({ product: p, heading: H = "h3" }: { product: Product; heading?: "h2" | "h3" }) {
  return (
    <Link href={`/shop/${p.slug}`} className="group flex h-full flex-col overflow-hidden rounded-[8px] border border-line bg-white">
      <span className="relative block aspect-[4/3] overflow-hidden bg-cloud">
        {p.photos[0] ? (
          <SafeImage src={p.photos[0]} alt="" fill sizes="(min-width:1024px) 30vw, (min-width:640px) 45vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.03] motion-reduce:transition-none" />
        ) : (
          <ImageIcon aria-hidden="true" className="absolute inset-0 m-auto size-9 text-stone/40" />
        )}
        <AvailabilityBadge status={p.status} className="absolute left-3 top-3" />
      </span>
      <span className="flex flex-1 flex-col p-5">
        <H className="font-display text-[1.15rem] font-bold leading-snug tracking-[-0.015em] text-ink group-hover:text-pine">{p.name}</H>
        {p.summary && <span className="mt-1.5 line-clamp-2 text-[0.95rem] leading-snug text-stone">{p.summary}</span>}
        <span className="mt-auto pt-4 text-[1.05rem] font-semibold text-ink">{priceLabel(p)}</span>
      </span>
    </Link>
  );
}
