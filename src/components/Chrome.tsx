import Link from "next/link";
import { Lockup, GoldDivider } from "@/components/Brand";
import { NAV, SITE } from "@/lib/site";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-[color:var(--color-rule)] bg-[#f7f2ea]/92 backdrop-blur-md">
      <div className="mx-auto flex h-[68px] max-w-[1320px] items-center justify-between gap-6 px-5 sm:px-8">
        <Link href="/" aria-label="ZVPRODUCTS home" className="shrink-0">
          <Lockup size={36} wordmarkClass="text-[15px] sm:text-[17px]" />
        </Link>

        <nav aria-label="Primary" className="hidden items-center gap-7 lg:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group relative py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-taupe transition-colors duration-200 hover:text-ink"
            >
              {item.label}
              <span className="absolute inset-x-0 -bottom-0.5 h-px scale-x-0 bg-gold transition-transform duration-300 group-hover:scale-x-100" />
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <a
            href={SITE.phoneHref}
            className="tnum hidden text-[12px] font-medium tracking-[0.08em] text-ink transition-colors hover:text-gold-dark sm:block"
          >
            {SITE.phoneDisplay}
          </a>
          <Link href="/contact" className="btn btn-solid hidden h-[38px] px-5 text-[10.5px] sm:inline-flex">
            Enquire
          </Link>

          <details className="relative lg:hidden">
            <summary
              className="flex h-10 w-10 cursor-pointer list-none items-center justify-center border border-[color:var(--color-rule)] text-ink"
              aria-label="Open menu"
            >
              <svg width="18" height="12" viewBox="0 0 18 12" fill="none" aria-hidden="true">
                <path d="M0 1h18M0 6h18M0 11h18" stroke="currentColor" strokeWidth="1.3" />
              </svg>
            </summary>
            <div className="absolute right-0 top-12 w-64 border border-[color:var(--color-rule)] bg-paper p-2 shadow-[0_18px_40px_rgba(20,16,13,0.12)]">
              {NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="block border-b border-[color:var(--color-rule)] px-4 py-3 text-[12px] font-semibold uppercase tracking-[0.16em] text-ink last:border-0"
                >
                  {item.label}
                </Link>
              ))}
              <a
                href={SITE.phoneHref}
                className="tnum block px-4 py-3 text-[13px] font-medium text-gold-dark"
              >
                Call {SITE.phoneDisplay}
              </a>
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-ink text-[#c9c0b3]">
      <div className="mx-auto max-w-[1320px] px-5 py-16 sm:px-8">
        <div className="grid gap-12 md:grid-cols-[1.3fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-3">
              <Lockup size={44} wordmarkClass="text-[19px]" />
            </div>
            <GoldDivider width={200} className="mt-5 opacity-70" />
            <p className="mt-5 max-w-sm text-[14px] leading-relaxed text-[#a79c8e]">
              A jewellery business built on accurate product information, careful presentation and
              patient customer assistance. {SITE.experience}.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a
                href={SITE.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn h-[42px] border border-white/20 px-5 text-[10.5px] text-[#e7ded1] transition-colors hover:border-gold hover:text-gold-light"
              >
                Instagram {SITE.instagramHandle}
              </a>
            </div>
          </div>

          <div>
            <p className="eyebrow text-gold-light">Contact</p>
            <ul className="mt-5 space-y-3 text-[14px]">
              <li>
                <a href={SITE.phoneHref} className="tnum transition-colors hover:text-gold-light">
                  Call {SITE.phoneDisplay}
                </a>
              </li>
              <li>
                <a href={SITE.whatsappUrl} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-gold-light">
                  WhatsApp enquiry
                </a>
              </li>
              <li>
                <a href={SITE.emailHref} className="break-all transition-colors hover:text-gold-light">
                  {SITE.email}
                </a>
              </li>
              <li>
                <a
                  href={SITE.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="transition-colors hover:text-gold-light"
                >
                  {SITE.instagramHandle}
                </a>
              </li>
            </ul>
          </div>

          <div>
            <p className="eyebrow text-gold-light">Explore</p>
            <ul className="mt-5 space-y-3 text-[14px]">
              {NAV.filter((n) => n.href !== "/").map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="transition-colors hover:text-gold-light">
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/admin" className="transition-colors hover:text-gold-light">
                  Admin dashboard
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-7 text-[11.5px] tracking-[0.08em] text-[#8b8175] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} ZVPRODUCTS. All product information is published as verified by the business.</p>
          <p className="uppercase tracking-[0.22em]">Jewellery · Product knowledge · Customer assistance</p>
        </div>
      </div>
    </footer>
  );
}
