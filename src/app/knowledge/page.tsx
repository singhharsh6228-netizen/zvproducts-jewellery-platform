import Link from "next/link";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { knowledgeArticles } from "@/db/schema";
import Reveal from "@/components/Reveal";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Jewellery knowledge",
  description:
    "Gold purity and karats, sterling silver, diamond cut clarity colour and carat, artificial jewellery materials, plating and finishing, and how jewellery is manufactured.",
};

const SECTIONS: { key: string; title: string; intro: string }[] = [
  {
    key: "gold",
    title: "Gold jewellery",
    intro:
      "Pure gold is soft, so jewellery is made in alloys described by karat. The karat number tells you how much of the metal is pure gold.",
  },
  {
    key: "silver",
    title: "Silver jewellery",
    intro:
      "Silver jewellery is commonly made in sterling silver, an alloy marked 925. Its brightness comes from the metal itself, so polishing and care matter.",
  },
  {
    key: "diamond",
    title: "Diamond jewellery",
    intro:
      "Diamonds are graded on four characteristics — cut, clarity, colour and carat — and the setting decides how securely and how brightly the stone is held.",
  },
  {
    key: "artificial",
    title: "Artificial & fashion jewellery",
    intro:
      "Most fashion jewellery is built on a base metal — brass, copper or stainless steel — finished with plating and set with CZ stones, crystals or beads.",
  },
  {
    key: "manufacturing",
    title: "Jewellery manufacturing process",
    intro:
      "From a sketch to a finished piece, the stages are broadly the same whether the item is cast, formed or assembled by hand.",
  },
];

export default async function KnowledgePage() {
  const articles = await db
    .select()
    .from(knowledgeArticles)
    .where(eq(knowledgeArticles.published, true))
    .orderBy(asc(knowledgeArticles.section), asc(knowledgeArticles.sortOrder));

  return (
    <>
      <section className="border-b border-[color:var(--color-rule)] bg-paper">
        <div className="mx-auto max-w-[1320px] px-5 pb-16 pt-20 sm:px-8">
          <p className="eyebrow">Jewellery knowledge</p>
          <h1 className="display-lg mt-6 max-w-[22ch]">
            Everything we know about jewellery, written down plainly.
          </h1>
          <p className="lead mt-8 max-w-[72ch]">
            Education first: how gold purity works, what 925 means, how diamonds are graded, what
            plating does and how a piece is actually made. Use it to judge any jewellery — ours
            included.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
          <Reveal>
            <figure>
              <img
                src="/images/materials.jpg"
                alt="Brass sheet, copper wire, cubic zirconia stones and crystal beads arranged on ivory paper"
                className="w-full object-cover"
                loading="lazy"
              />
              <figcaption className="mt-4 text-[12px] leading-relaxed text-taupe-light">
                Base metals, stones and beads: the building blocks described in this reference.
              </figcaption>
            </figure>
          </Reveal>

          <Reveal delay={100}>
            <div className="border border-[color:var(--color-rule)] bg-satin/60 p-8">
              <p className="eyebrow">Important distinction</p>
              <h2 className="mt-4 font-display text-[27px] leading-tight text-ink">
                Educational information vs. verified product specifications
              </h2>
              <p className="mt-5 text-[14.5px] leading-[1.85]">
                Everything on this page is general jewellery education. It describes what materials
                and processes exist in the industry — it does not describe any specific ZVPRODUCTS
                item.
              </p>
              <p className="mt-4 text-[14.5px] leading-[1.85]">
                A product is described as gold, silver or diamond only when its specification has been
                verified and recorded in our catalogue. For the actual material of any piece, always
                read the specification shown on that product, or ask us directly.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-5 pb-24 sm:px-8">
        {SECTIONS.map((section) => {
          const items = articles.filter((a) => a.section === section.key);
          return (
            <section key={section.key} id={section.key} className="scroll-mt-24 border-t border-[color:var(--color-rule)] py-16">
              <div className="grid gap-10 lg:grid-cols-[minmax(0,28ch)_1fr] lg:gap-16">
                <div>
                  <p className="eyebrow">{section.key.replace("artificial", "fashion jewellery")}</p>
                  <h2 className="display-md mt-4">{section.title}</h2>
                  <p className="mt-5 max-w-[34ch] text-[14px] leading-[1.8] text-taupe-light">{section.intro}</p>
                </div>

                <div>
                  {items.length === 0 ? (
                    <p className="text-[14px] text-taupe-light">
                      This section is being prepared by the business. Ask the AI jewellery expert or
                      contact us in the meantime.
                    </p>
                  ) : (
                    <div className="grid gap-x-12 gap-y-9 sm:grid-cols-2">
                      {items.map((a) => (
                        <article key={a.id} className="border-t border-[color:var(--color-rule)] pt-5">
                          <h3 className="font-display text-[21px] leading-tight text-ink">{a.title}</h3>
                          {a.summary ? (
                            <p className="mt-2.5 text-[13.5px] leading-[1.75] text-taupe">{a.summary}</p>
                          ) : null}
                          <div className="mt-3 space-y-2.5">
                            {a.body
                              .split(/\n{1,}/)
                              .filter((line) => line.trim().length)
                              .map((line, i) => (
                                <p key={i} className="text-[13.5px] leading-[1.8]">
                                  {line}
                                </p>
                              ))}
                          </div>
                        </article>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>
          );
        })}

        <div className="border-t border-[color:var(--color-rule)] pt-16">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <div>
              <h2 className="display-md max-w-[24ch]">Still unsure about a specification?</h2>
              <p className="mt-5 max-w-[60ch] text-[14.5px] leading-[1.8]">
                Ask the AI jewellery expert for a quick explanation, or send the question to the
                business and we will answer it ourselves.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/ai" className="btn btn-solid">
                Ask the AI expert
              </Link>
              <Link href="/contact" className="btn btn-ghost">
                Contact the business
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
