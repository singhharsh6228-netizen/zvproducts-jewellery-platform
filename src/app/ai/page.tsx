import Chat from "@/components/Chat";
import Reveal from "@/components/Reveal";
import { SITE } from "@/lib/site";

export const metadata = {
  title: "AI jewellery expert",
  description:
    "Ask the ZVPRODUCTS AI jewellery expert about products, prices, colours, materials, stock, jewellery care and jewellery knowledge. Answers in English, Hindi and Hinglish.",
};

const CAPABILITIES = [
  {
    t: "Product information",
    d: "Name, category, price, colours, material, sizes, description and availability — read directly from the live product database.",
  },
  {
    t: "Recommendations",
    d: "Budget-based, category-based, colour-based, gift-based or availability-based suggestions drawn only from real ZVPRODUCTS products.",
  },
  {
    t: "Jewellery knowledge",
    d: "Gold purity and karats, sterling silver, diamond grading, plating, finishing, care and the manufacturing process.",
  },
  {
    t: "Shopping guidance",
    d: "Matching pieces, what suits a particular occasion, how to compare two items and what to check before buying.",
  },
  {
    t: "Languages",
    d: "English, Hindi and Hinglish — write the way you would speak to us in the shop.",
  },
  {
    t: "Honesty rules",
    d: "The expert never invents products, prices, materials or stock. If a detail is not recorded, it says so and suggests asking the business directly.",
  },
];

export default async function AiPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const params = await searchParams;

  return (
    <>
      <section className="border-b border-[color:var(--color-rule)] bg-paper">
        <div className="mx-auto max-w-[1320px] px-5 pb-16 pt-20 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-10">
            <div>
              <p className="eyebrow">AI jewellery expert</p>
              <h1 className="display-lg mt-6 max-w-[20ch]">
                A jewellery expert that reads our own records.
              </h1>
              <p className="lead mt-8 max-w-[64ch]">
                Trained on jewellery knowledge and connected live to the ZVPRODUCTS product database —
                so every price, colour and stock figure it gives you is the one the business has
                recorded.
              </p>
            </div>
            <div className="max-w-[36ch] border-l border-gold/50 pl-6 text-[13px] leading-[1.85] text-taupe-light">
              Ask in English, हिन्दी or Hinglish. For anything the assistant cannot verify, it will
              hand you over to the business on {SITE.phoneDisplay}.
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-5 py-14 sm:px-8">
        <Chat initialQuestion={params.q} />
      </section>

      <section className="mx-auto max-w-[1320px] px-5 pb-24 sm:px-8">
        <Reveal>
          <p className="eyebrow">What it can do</p>
          <h2 className="display-md mt-5 max-w-[24ch]">Six things the expert is built for</h2>
        </Reveal>
        <div className="mt-12 grid gap-x-12 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {CAPABILITIES.map((c, i) => (
            <Reveal key={c.t} delay={i * 70}>
              <div className="border-t border-[color:var(--color-rule)] pt-5">
                <h3 className="font-display text-[23px] leading-tight text-ink">{c.t}</h3>
                <p className="mt-3 text-[13.5px] leading-[1.8]">{c.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
