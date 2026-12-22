import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { AvailabilityBadge, ProductCard } from "@/components/shop/product-card";
import { OrderForm } from "@/components/shop/order-form";
import { ProductPhotos } from "@/components/shop/product-photos";
import { ButtonLink } from "@/components/site/ui";
import { getProduct, getProducts } from "@/lib/content/shop-server";
import { priceLabel } from "@/lib/content/shop";
import { SITE_URL, breadcrumbJsonLd, ldJson, pageMeta } from "@/lib/seo";
import { site } from "@/lib/site";

export const revalidate = 300;
export const dynamicParams = true;

type Props = { params: Promise<{ slug: string }> };

export async function generateStaticParams() {
  return (await getProducts()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).slug);
  if (!p) return { title: "Product" };
  return pageMeta({ path: `/shop/${p.slug}`, title: p.name, description: `${priceLabel(p)}. ${p.summary}`, ...(p.photos[0] ? { image: p.photos[0] } : {}) });
}

export default async function ProductPage({ params }: Props) {
  const p = await getProduct((await params).slug);
  if (!p) notFound();
  const others = (await getProducts()).filter((x) => x.slug !== p.slug).slice(0, 3);
  const paragraphs = (p.details ?? "").split(/\n\s*\n/).map((t) => t.trim()).filter(Boolean);
  const path = `/shop/${p.slug}`;
  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.summary || p.name,
    ...(p.photos.length ? { image: p.photos.map((s) => (s.startsWith("http") ? s : `${SITE_URL}${s}`)) } : {}),
    ...(p.price !== null
      ? {
          offers: {
            "@type": "Offer",
            price: p.price,
            priceCurrency: "NGN",
            url: `${SITE_URL}${path}`,
            availability: `https://schema.org/${{ available: "InStock", coming_soon: "PreOrder", sold_out: "SoldOut" }[p.status]}`,
            seller: { "@type": "Organization", name: site.name },
          },
        }
      : {}),
  };
  return (
    <>
      <Navbar />
      <main id="main">
        <script type="application/ld+json" dangerouslySetInnerHTML={ldJson([ld, breadcrumbJsonLd([{ label: "Shop", href: "/shop" }, { label: p.name }], path)])} />
        <section className="bg-paper py-8 sm:py-12">
          <div className="shell">
            <Link href="/shop" className="inline-flex items-center gap-2 text-[0.9rem] text-stone hover:text-pine"><ArrowLeft className="size-4" /> All products</Link>
            <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-7">
                <ProductPhotos photos={p.photos} name={p.name} />
                <div className="mt-8">
                  <AvailabilityBadge status={p.status} />
                  <h1 className="display mt-4 text-[clamp(1.9rem,3.6vw,3rem)] text-ink">{p.name}</h1>
                  <p className="mt-3 text-[1.35rem] font-semibold text-pine">{priceLabel(p)}</p>
                  {p.summary && <p className="mt-5 text-[1.1rem] leading-relaxed text-ink">{p.summary}</p>}
                  {paragraphs.map((t, i) => <p key={i} className="prose-body mt-4 whitespace-pre-line text-stone">{t}</p>)}
                </div>
              </div>
              <aside className="lg:col-span-5">
                <div className="rounded-[8px] border border-line bg-white p-6 sm:p-8 lg:sticky lg:top-28">
                  {p.status === "available" ? (
                    <OrderForm product={p} />
                  ) : (
                    <>
                      <h2 className="font-display text-[1.35rem] font-bold tracking-[-0.02em] text-ink">{p.status === "coming_soon" ? "Coming soon" : "Sold out for now"}</h2>
                      <p className="mt-2 text-stone">{p.status === "coming_soon" ? "This product is not ready to order yet." : "The last batch has gone."} Call the Centre to ask when it will be available.</p>
                      <ButtonLink href={site.phoneHref} className="mt-6 w-full">Call {site.phone}</ButtonLink>
                    </>
                  )}
                </div>
              </aside>
            </div>
          </div>
        </section>
        {others.length > 0 && (
          <section className="bg-mist py-14 sm:py-20">
            <div className="shell">
              <h2 className="display text-[clamp(1.75rem,3vw,2.5rem)] text-ink">More from the shop</h2>
              <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{others.map((o) => <li key={o.slug}><ProductCard product={o} /></li>)}</ul>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
