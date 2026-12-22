import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { PageHero } from "@/components/site/page-hero";
import { ProductCard } from "@/components/shop/product-card";
import { ButtonLink } from "@/components/site/ui";
import { getProducts } from "@/lib/content/shop-server";
import { pageMeta } from "@/lib/seo";
import { SHOP_OPEN, site } from "@/lib/site";

export const metadata: Metadata = pageMeta({
  path: "/shop",
  title: "Shop",
  description: "Buy produce from the TCoEFS farm and enterprise units at the University of Jos. Order online, then pay when the Centre confirms.",
  image: "/ENTERPRISE_and_DEMONSTRATION/greenhouse-1-opt.webp",
});

export const revalidate = 300;

const STEPS = [
  ["Order", "Choose a product and tell us how many you need. You get an order number."],
  ["We call you", "We confirm the stock, the pickup or delivery, and how to pay."],
  ["Pay and collect", "Pay by transfer or at pickup, then collect your order or receive it."],
];

export default async function ShopPage() {
  if (!SHOP_OPEN) notFound();
  const products = await getProducts();
  const categories = [...new Set(products.map((p) => p.category))];
  const grouped = categories.length > 1;
  return (
    <>
      <Navbar />
      <main id="main">
        <PageHero
          crumbs={[{ label: "Shop" }]}
          title="Shop"
          lede="Produce from the Centre's farm and enterprise units. What you buy helps pay for research and training."
          image="/ENTERPRISE_and_DEMONSTRATION/greenhouse-1-opt.webp"
          imageAlt="Greenhouse crop production at TCoEFS"
        />
        <section className="bg-mist py-14 sm:py-20">
          <div className="shell">
            {products.length === 0 ? (
              <div className="mx-auto max-w-xl py-8 text-center">
                <h2 className="display text-[clamp(1.75rem,3vw,2.5rem)] text-ink">Products are on the way</h2>
                <p className="mt-4 text-[1.05rem] text-stone">We are preparing the first list. To ask what is ready now, call {site.phone} or send us an email.</p>
                <div className="mt-7 flex flex-wrap justify-center gap-3">
                  <ButtonLink href={site.phoneHref}>Call the Centre</ButtonLink>
                  <ButtonLink href={`mailto:${site.email}?subject=${encodeURIComponent("Shop enquiry")}`} variant="outline-dark">Send an email</ButtonLink>
                </div>
              </div>
            ) : (
              <div className="space-y-14">
                {(grouped ? categories : [null]).map((c) => (
                  <div key={c ?? "all"}>
                    {grouped && <h2 className="display mb-6 text-[clamp(1.5rem,2.4vw,2rem)] text-ink">{c || "Other products"}</h2>}
                    <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                      {products.filter((p) => c === null || p.category === c).map((p) => (
                        <li key={p.slug}><ProductCard product={p} heading={grouped ? "h3" : "h2"} /></li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
        {products.length > 0 && (
          <section className="bg-paper py-14 sm:py-20">
            <div className="shell">
              <h2 className="display text-[clamp(1.75rem,3vw,2.5rem)] text-ink">How ordering works</h2>
              <ol className="mt-8 grid gap-8 md:grid-cols-3">
                {STEPS.map(([title, body], i) => (
                  <li key={title} className="border-t-2 border-pine pt-5">
                    <h3 className="font-display text-[1.15rem] font-bold text-ink">{i + 1}. {title}</h3>
                    <p className="mt-2 text-stone">{body}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
}
