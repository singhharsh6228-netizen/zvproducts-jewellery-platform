import Link from "next/link";
import EnquiryForm from "@/components/EnquiryForm";
import Reveal from "@/components/Reveal";
import { getCatalog } from "@/lib/catalog";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Contact & enquiry",
  description:
    "Contact ZVPRODUCTS by phone, WhatsApp, email or Instagram, or send a customer enquiry about price, availability, specifications or matching pieces.",
};

export default async function ContactPage() {
  const catalog = await getCatalog();

  return (
    <>
      <section className="border-b border-[color:var(--color-rule)] bg-paper">
        <div className="mx-auto max-w-[1320px] px-5 pb-16 pt-20 sm:px-8">
          <p className="eyebrow">Contact</p>
          <h1 className="display-lg mt-6 max-w-[20ch]">Speak to the business directly.</h1>
          <p className="lead mt-8 max-w-[68ch]">
            Ask about pricing, availability, specifications, matching pieces or a general question.
            Enquiries reach the business securely and are answered personally.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8">
        <div className="grid gap-14 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
          <Reveal>
            <EnquiryForm products={catalog.map((p) => p.name)} />
          </Reveal>

          <Reveal delay={120} className="space-y-8">
            <div className="border border-[color:var(--color-rule)] bg-satin/60 p-8">
              <p className="eyebrow">Direct channels</p>
              <ul className="mt-6 space-y-5">
                <li className="border-b border-[color:var(--color-rule)] pb-5">
                  <p className="label">Phone & WhatsApp</p>
                  <a href={SITE.phoneHref} className="tnum mt-2 block font-display text-[28px] text-ink hover:text-gold-dark">
                    {SITE.phoneDisplay}
                  </a>
                  <a
                    href={SITE.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 inline-block text-[13px] text-lacquer underline underline-offset-4 hover:text-gold-dark"
                  >
                    Start a WhatsApp enquiry
                  </a>
                </li>
                <li className="border-b border-[color:var(--color-rule)] pb-5">
                  <p className="label">Email</p>
                  <a href={SITE.emailHref} className="mt-2 block break-all text-[15px] text-ink hover:text-gold-dark">
                    {SITE.email}
                  </a>
                </li>
                <li>
                  <p className="label">Instagram</p>
                  <a
                    href={SITE.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-2 block text-[15px] text-ink hover:text-gold-dark"
                  >
                    {SITE.instagramHandle}
                  </a>
                </li>
              </ul>
            </div>

            <div className="border border-[color:var(--color-rule)] p-8">
              <p className="eyebrow">What to expect</p>
              <ol className="mt-5 space-y-4 text-[13.5px] leading-[1.8]">
                <li className="flex gap-4">
                  <span className="tnum text-gold">01</span>
                  <span>Your enquiry is recorded with your name, phone, email and message.</span>
                </li>
                <li className="flex gap-4">
                  <span className="tnum text-gold">02</span>
                  <span>It appears in the business dashboard, visible only to authorised administration.</span>
                </li>
                <li className="flex gap-4">
                  <span className="tnum text-gold">03</span>
                  <span>
                    The business responds on your preferred channel — call, WhatsApp, email or
                    Instagram.
                  </span>
                </li>
              </ol>
            </div>

            <div className="border border-gold/35 bg-[rgba(168,130,60,0.08)] p-8">
              <p className="eyebrow">Looking for something specific?</p>
              <p className="mt-4 text-[13.5px] leading-[1.8]">
                The AI jewellery expert can tell you what is currently listed, at which price, in
                which colours and whether it is in stock — directly from the live catalogue.
              </p>
              <Link href="/ai" className="btn btn-ghost mt-6">
                Ask the AI expert
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
