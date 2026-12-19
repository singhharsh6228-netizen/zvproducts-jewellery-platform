import Link from "next/link";
import { GoldDivider } from "@/components/Brand";
import { ContactStrip } from "@/components/ProductBits";
import Reveal from "@/components/Reveal";
import { SITE } from "@/lib/site";

export const metadata = {
  title: "About the business",
  description:
    "Who ZVPRODUCTS is, how we work, what we know about jewellery and how we assist customers — approximately two years of jewellery business experience.",
};

const PROFILE = [
  {
    k: "Who we are",
    v: "ZVPRODUCTS is a jewellery business focused on jewellery collections, product knowledge, customer assistance and quality presentation. We have approximately two years of experience in the jewellery trade.",
  },
  {
    k: "Our experience",
    v: "Around two years spent handling jewellery daily: sourcing pieces, checking finishing, recording specifications, presenting collections and answering customer questions. We do not claim awards, certifications or history we do not have.",
  },
  {
    k: "Our understanding of jewellery",
    v: "We understand purity and karat marking, plating and finishing, stone setting, alloys and base metals, and how each of these affects look, wear and price. That understanding is what allows us to describe a piece accurately.",
  },
  {
    k: "Our product categories",
    v: "Necklaces and chains, earrings, rings, bangles and bracelets, pendants and sets — in gold-plated, silver-toned and stone-set fashion jewellery, with material information recorded for each item.",
  },
  {
    k: "Our business approach",
    v: "Straightforward dealing: the price shown is the price recorded, the photograph is of the actual piece, and the availability is read from live stock. If we cannot verify a specification, we leave it unstated rather than guess.",
  },
  {
    k: "Our customer service",
    v: "Every enquiry is answered personally through call, WhatsApp, email or Instagram, supported by an AI jewellery expert that reads the same product records we use, so the information you get is consistent.",
  },
  {
    k: "Our commitment to accuracy",
    v: "Product information is treated as a record, not as marketing. When a specification changes — price, colour, material or stock — the change is made in the catalogue and is immediately reflected everywhere on this website.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="border-b border-[color:var(--color-rule)] bg-paper">
        <div className="mx-auto max-w-[1320px] px-5 pb-20 pt-20 sm:px-8">
          <p className="eyebrow">About the business</p>
          <h1 className="display-lg mt-6 max-w-[20ch]">
            A jewellery house that answers for what it publishes.
          </h1>
          <p className="lead mt-8 max-w-[70ch]">
            ZVPRODUCTS exists to present jewellery clearly: real pieces, recorded specifications,
            live availability and patient assistance. {SITE.experience}.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8">
        <div className="grid gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
          <div>
            {PROFILE.map((row, i) => (
              <Reveal key={row.k} delay={i * 60}>
                <div className="grid gap-3 border-t border-[color:var(--color-rule)] py-8 md:grid-cols-[minmax(0,20ch)_1fr] md:gap-10">
                  <h2 className="font-display text-[24px] leading-tight text-ink">{row.k}</h2>
                  <p className="max-w-[62ch] text-[14.5px] leading-[1.85]">{row.v}</p>
                </div>
              </Reveal>
            ))}
            <div className="border-t border-[color:var(--color-rule)]" />
          </div>

          <Reveal delay={120}>
            <figure className="lg:sticky lg:top-24">
              <img
                src="/images/atelier.jpg"
                alt="A jewellery workbench with pliers, files, chain and a folded cloth in warm window light"
                className="w-full object-cover"
                loading="lazy"
              />
              <figcaption className="mt-4 text-[12px] leading-relaxed text-taupe-light">
                The everyday work of a jewellery business: checking, cleaning, recording and
                presenting each piece before it is listed.
              </figcaption>
            </figure>

            <div className="mt-10 border border-[color:var(--color-rule)] bg-satin/60 p-8">
              <p className="eyebrow">Business details</p>
              <dl className="mt-5 space-y-4 text-[13.5px]">
                <div className="flex justify-between gap-6 border-b border-[color:var(--color-rule)] pb-3">
                  <dt className="text-taupe-light">Business</dt>
                  <dd className="text-ink">ZVPRODUCTS</dd>
                </div>
                <div className="flex justify-between gap-6 border-b border-[color:var(--color-rule)] pb-3">
                  <dt className="text-taupe-light">Industry</dt>
                  <dd className="text-ink">Jewellery</dd>
                </div>
                <div className="flex justify-between gap-6 border-b border-[color:var(--color-rule)] pb-3">
                  <dt className="text-taupe-light">Experience</dt>
                  <dd className="text-ink">Approximately 2 years</dd>
                </div>
                <div className="flex justify-between gap-6 border-b border-[color:var(--color-rule)] pb-3">
                  <dt className="text-taupe-light">Phone</dt>
                  <dd>
                    <a href={SITE.phoneHref} className="tnum text-ink hover:text-gold-dark">
                      {SITE.phoneDisplay}
                    </a>
                  </dd>
                </div>
                <div className="flex justify-between gap-6 border-b border-[color:var(--color-rule)] pb-3">
                  <dt className="text-taupe-light">Email</dt>
                  <dd>
                    <a href={SITE.emailHref} className="break-all text-ink hover:text-gold-dark">
                      {SITE.email}
                    </a>
                  </dd>
                </div>
                <div className="flex justify-between gap-6">
                  <dt className="text-taupe-light">Instagram</dt>
                  <dd>
                    <a
                      href={SITE.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-ink hover:text-gold-dark"
                    >
                      {SITE.instagramHandle}
                    </a>
                  </dd>
                </div>
              </dl>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-y border-[color:var(--color-rule)] bg-ink">
        <div className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8">
          <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <p className="eyebrow text-gold-light">How a piece reaches you</p>
              <h2 className="display-md mt-6 text-[#f4ecdf]">
                Checked, recorded, photographed and listed — before it is ever offered to you.
              </h2>
              <div className="mt-8">
                <GoldDivider width={240} className="opacity-80" />
              </div>
            </div>
            <ol className="space-y-5">
              {[
                "Specification recorded — material, colours, sizes and price are written down as verified.",
                "Photographed — the actual piece, on a plain ground, under consistent light.",
                "Stocked — quantity entered into inventory, with low-stock thresholds set per item.",
                "Listed — published to the collections ledger and read live by the AI jewellery expert.",
              ].map((step, i) => (
                <li key={step} className="flex gap-5 border-b border-white/10 pb-5">
                  <span className="tnum font-display text-[20px] text-gold-light">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="text-[14px] leading-[1.8] text-[#c2b7a8]">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div>
            <p className="eyebrow">Talk to the business</p>
            <h2 className="display-md mt-5 max-w-[22ch]">
              We would rather answer your question than let you assume.
            </h2>
            <div className="mt-8">
              <ContactStrip />
            </div>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/contact" className="btn btn-solid">
              Send an enquiry
            </Link>
            <Link href="/collections" className="btn btn-ghost">
              Browse collections
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
