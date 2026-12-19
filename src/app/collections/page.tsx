import ProductLedger from "@/components/ProductLedger";
import Reveal from "@/components/Reveal";
import { getCatalog } from "@/lib/catalog";
import { db } from "@/db";
import { categories } from "@/db/schema";
import { asc } from "drizzle-orm";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Jewellery collections",
  description:
    "The live ZVPRODUCTS jewellery ledger: actual product photographs, prices, colours, materials and stock availability, with search, filtering and sorting.",
};

export default async function CollectionsPage() {
  const [catalog, cats] = await Promise.all([
    getCatalog(),
    db.select().from(categories).orderBy(asc(categories.sortOrder)),
  ]);

  return (
    <>
      <section className="bg-paper">
        <div className="mx-auto max-w-[1320px] px-5 pb-12 pt-20 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <Reveal>
              <p className="eyebrow">Collections</p>
              <h1 className="display-lg mt-6 max-w-[18ch]">The jewellery ledger</h1>
              <p className="lead mt-7 max-w-[64ch]">
                Every piece below is a real ZVPRODUCTS record: the actual photograph, the recorded
                price, the verified colours and material, and stock exactly as it stands right now.
              </p>
            </Reveal>
            <Reveal delay={120}>
              <p className="max-w-[34ch] border-l border-gold/50 pl-5 text-[13px] leading-[1.8] text-taupe-light">
                Hover a row to bring the piece into the plate on the right. Click a row for the full
                specification and a direct enquiry option.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <ProductLedger
        products={catalog}
        categories={cats.map((c) => ({ slug: c.slug, name: c.name }))}
      />
    </>
  );
}
