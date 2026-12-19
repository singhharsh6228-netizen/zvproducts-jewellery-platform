import Link from "next/link";
import { GoldDivider } from "@/components/Brand";
import { ContactStrip, ProductCard } from "@/components/ProductBits";
import Reveal from "@/components/Reveal";
import { getCatalog } from "@/lib/catalog";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

const EXPERTISE = [
  {
    no: "01",
    title: "Verified product information",
    body: "Every listing states the material, colours and price exactly as recorded in our own catalogue. We do not describe an item as gold, silver or diamond unless its specification has been verified.",
  },
  {
    no: "02",
    title: "Live stock, honestly shown",
    body: "Availability is read from stock records, not from a photograph. When a piece is down to its last unit or sold out, the website says so before you ask.",
  },
  {
    no: "03",
    title: "Patient customer assistance",
    body: "Questions about price, sizing, colour, care, gifting or matching pieces are answered one by one — by our AI jewellery expert and directly by us on call, WhatsApp or Instagram.",
  },
  {
    no: "04",
    title: "Jewellery knowledge, shared openly",
    body: "Gold purity, sterling silver, diamond grading, plating and finishing are explained in plain language so you can judge any piece for yourself.",
  },
];

export default async function HomePage() {
  const catalog = await getCatalog();
  const featured = catalog.filter((p) => p.featured).slice(0, 3);
  const shown = featured.length ? featured : catalog.slice(0, 3);
  const total = catalog.length;
  const inStock = catalog.filter((p) => p.stock > 0).length;

  return (
    <>
      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-ink">
        <img
          src="/images/hero-satin.jpg"
          alt="Ivory satin with gold plated jewellery photographed in warm window light"
          className="absolute inset-0 h-full w-full object-cover object-[70%_center] opacity-95"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, #14100D 6%, rgba(20,16,13,0.86) 38%, rgba(20,16,13,0.24) 68%, rgba(20,16,13,0.1) 100%)",
          }}
        />
        <div className="relative mx-auto flex min-h-[600px] max-w-[1320px] items-center px-5 py-20 sm:px-8 lg:min-h-[78vh]">
          <div className="max-w-[640px]">
            <p className="eyebrow text-gold-light">ZVPRODUCTS · Jewellery business</p>
            <h1 className="display-xl mt-6 text-[#f4ecdf]">
              Jewellery presented
              <br />
              with <em className="font-light italic text-gold-light">honest</em> detail.
            </h1>
            <p className="mt-7 max-w-[520px] text-[15.5px] leading-relaxed text-[#c6bcae]">
              Real collections, verified specifications, live stock and jewellery knowledge —
              supported by an AI jewellery expert that reads directly from our own product records.
              {SITE.experience}.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/collections" className="btn btn-gold">
                View collections
              </Link>
              <Link
                href="/ai"
                className="btn border border-white/25 px-6 text-[#efe6d8] transition-colors hover:border-gold-light hover:text-gold-light"
              >
                Ask the AI jewellery expert
              </Link>
            </div>
            <div className="mt-10">
              <GoldDivider width={260} className="opacity-80" />
            </div>
          </div>
        </div>
      </section>

      {/* LEDGER STRIP */}
      <section className="border-b border-[color:var(--color-rule)] bg-paper">
        <div className="mx-auto grid max-w-[1320px] grid-cols-2 gap-y-8 px-5 py-12 sm:px-8 lg:grid-cols-4">
          {[
            { k: "Experience", v: "~2 years", s: "In the jewellery business" },
            { k: "Catalogue", v: String(total).padStart(2, "0"), s: "Listed products in the live database" },
            { k: "Available now", v: String(inStock).padStart(2, "0"), s: "Items with stock recorded" },
            { k: "Direct line", v: SITE.phoneDisplay, s: "Call, WhatsApp or Instagram" },
          ].map((item) => (
            <div key={item.k} className="border-l border-[color:var(--color-rule)] pl-5">
              <p className="eyebrow">{item.k}</p>
              <p className="tnum mt-3 font-display text-[30px] leading-none text-ink">{item.v}</p>
              <p className="mt-2 text-[12.5px] leading-relaxed text-taupe-light">{item.s}</p>
            </div>
          ))}
        </div>
      </section>

      {/* INTRO */}
      <section className="mx-auto max-w-[1320px] px-5 py-24 sm:px-8">
        <div className="grid gap-14 lg:grid-cols-[0.85fr_1.15fr]">
          <Reveal>
            <p className="eyebrow">The house</p>
            <h2 className="display-lg mt-6">
              A jewellery business built
              <br />
              on what is actually true.
            </h2>
          </Reveal>
          <Reveal delay={120} className="space-y-6">
            <p className="lead">
              ZVPRODUCTS is a jewellery business with approximately two years of experience in
              collections, product knowledge, customer assistance and careful presentation.
            </p>
            <p className="max-w-[62ch] text-[15px] leading-[1.75]">
              We work in gold-plated, silver-toned and stone-set fashion jewellery — chains,
              earrings, rings, bangles, pendants and bracelets — and we publish each item with its
              actual photograph, actual price, recorded colours, material information and current
              stock. Nothing on this website is dressed up to look like something it is not.
            </p>
            <p className="max-w-[62ch] text-[15px] leading-[1.75]">
              If a specification is not recorded, we say so rather than guess. That is the whole
              approach: accurate information, patient assistance, and a collection presented the way
              a jeweller would show it to you across the counter.
            </p>
            <div className="pt-4">
              <Link href="/about" className="btn btn-ghost">
                Read about the business
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      {/* FEATURED */}
      <section className="border-y border-[color:var(--color-rule)] bg-satin/70">
        <div className="mx-auto max-w-[1320px] px-5 py-24 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <Reveal>
              <p className="eyebrow">Featured pieces</p>
              <h2 className="display-lg mt-5">From the current collection</h2>
            </Reveal>
            <Reveal delay={100}>
              <Link href="/collections" className="btn btn-solid">
                Open the full ledger
              </Link>
            </Reveal>
          </div>

          <div className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((p, i) => (
              <Reveal key={p.id} delay={i * 110}>
                <ProductCard product={p} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* EXPERTISE LEDGER */}
      <section className="mx-auto max-w-[1320px] px-5 py-24 sm:px-8">
        <Reveal>
          <p className="eyebrow">How we work</p>
          <h2 className="display-lg mt-5 max-w-[16ch]">Expertise you can check for yourself</h2>
        </Reveal>
        <div className="mt-14">
          {EXPERTISE.map((row, i) => (
            <Reveal key={row.no} delay={i * 80}>
              <div className="grid gap-5 border-t border-[color:var(--color-rule)] py-9 md:grid-cols-[90px_minmax(0,22ch)_1fr] md:gap-10">
                <p className="tnum font-display text-[22px] text-gold">{row.no}</p>
                <h3 className="font-display text-[27px] leading-tight text-ink">{row.title}</h3>
                <p className="max-w-[68ch] text-[14.5px] leading-[1.8]">{row.body}</p>
              </div>
            </Reveal>
          ))}
          <div className="border-t border-[color:var(--color-rule)]" />
        </div>
      </section>

      {/* AI BAND */}
      <section className="relative isolate overflow-hidden bg-ink">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage: "url('/images/materials.jpg')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div className="relative mx-auto max-w-[1320px] px-5 py-24 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
            <Reveal>
              <p className="eyebrow text-gold-light">AI jewellery expert</p>
              <h2 className="display-lg mt-6 text-[#f4ecdf]">
                Ask anything about jewellery.
                <br />
                Get answers from our own catalogue.
              </h2>
              <p className="mt-7 max-w-[60ch] text-[15px] leading-[1.8] text-[#bdb2a3]">
                The ZVPRODUCTS AI jewellery expert answers in English, Hindi and Hinglish. It reads
                live product records for prices, colours, materials and stock — so it never invents an
                item, never guesses a price and always tells you when something is not listed.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link href="/ai" className="btn btn-gold">
                  Start a conversation
                </Link>
                <Link
                  href="/contact"
                  className="btn border border-white/25 px-6 text-[#efe6d8] transition-colors hover:border-gold-light hover:text-gold-light"
                >
                  Enquire directly
                </Link>
              </div>
            </Reveal>

            <Reveal delay={120}>
              <ul className="space-y-3">
                {[
                  "What jewellery collections are available?",
                  "Show me something under ₹2,000",
                  "Is this necklace in stock right now?",
                  "What is the difference between 18K and 22K gold?",
                  "Which pieces are suitable for gifting?",
                  "How do I maintain artificial jewellery?",
                ].map((q) => (
                  <li key={q}>
                    <Link
                      href={`/ai?q=${encodeURIComponent(q)}`}
                      className="group flex items-center justify-between gap-4 border border-white/12 px-5 py-4 text-[13.5px] text-[#ddd2c2] transition-colors hover:border-gold/60 hover:text-gold-light"
                    >
                      {q}
                      <span className="text-gold-light transition-transform duration-300 group-hover:translate-x-1">
                        →
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>
        </div>
      </section>

      {/* KNOWLEDGE */}
      <section className="mx-auto max-w-[1320px] px-5 py-24 sm:px-8">
        <div className="grid gap-14 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <Reveal>
              <p className="eyebrow">Jewellery knowledge</p>
              <h2 className="display-lg mt-5 max-w-[18ch]">Understand the piece before you buy it</h2>
            </Reveal>
            <div className="mt-10">
              {[
                { t: "Gold jewellery", d: "Purity, the karat system, 18K / 22K / 24K, plating, finishing and manufacturing." },
                { t: "Silver jewellery", d: "Sterling silver, 925 marks, purity, polishing, finishing and everyday care." },
                { t: "Diamond jewellery", d: "Cut, clarity, colour and carat, plus the settings you will see in a finished piece." },
                { t: "Artificial & fashion jewellery", d: "Brass, copper, stainless steel, alloys, CZ stones, crystals, beads and plating." },
                { t: "Manufacturing process", d: "Concept, material selection, casting, forming, stone setting, polishing, plating, inspection." },
              ].map((item, i) => (
                <Reveal key={item.t} delay={i * 70}>
                  <Link
                    href="/knowledge"
                    className="group grid gap-2 border-t border-[color:var(--color-rule)] py-6 md:grid-cols-[minmax(0,24ch)_1fr] md:gap-10"
                  >
                    <h3 className="font-display text-[25px] leading-tight text-ink transition-colors group-hover:text-gold-dark">
                      {item.t}
                    </h3>
                    <p className="max-w-[62ch] text-[14px] leading-[1.75]">{item.d}</p>
                  </Link>
                </Reveal>
              ))}
              <div className="border-t border-[color:var(--color-rule)]" />
            </div>
          </div>

          <Reveal delay={140}>
            <figure className="relative">
              <img
                src="/images/materials.jpg"
                alt="Jewellery raw materials — brass sheet, copper wire, stones and beads laid on ivory paper"
                className="w-full object-cover"
                loading="lazy"
              />
              <figcaption className="mt-4 text-[12px] leading-relaxed text-taupe-light">
                Educational reference: brass sheet, copper wire, cubic zirconia and crystal beads —
                the base materials behind most fashion jewellery.
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </section>

      {/* CONTACT CTA */}
      <section className="border-t border-[color:var(--color-rule)] bg-satin/70">
        <div className="mx-auto max-w-[1320px] px-5 py-24 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-[1fr_0.9fr] lg:items-end">
            <Reveal>
              <p className="eyebrow">Customer assistance</p>
              <h2 className="display-lg mt-5 max-w-[20ch]">
                Questions about a piece? Speak to us directly.
              </h2>
              <p className="mt-6 max-w-[58ch] text-[15px] leading-[1.8]">
                Price, availability, specifications, matching pieces or general questions — send an
                enquiry and the business will respond personally. You can also reach us on Instagram
                at {SITE.instagramHandle}.
              </p>
            </Reveal>
            <Reveal delay={120} className="space-y-6">
              <div className="flex flex-wrap gap-3">
                <Link href="/contact" className="btn btn-solid">
                  Send an enquiry
                </Link>
                <a href={SITE.whatsappUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                  WhatsApp us
                </a>
              </div>
              <ContactStrip />
            </Reveal>
          </div>
        </div>
      </section>
    </>
  );
}
