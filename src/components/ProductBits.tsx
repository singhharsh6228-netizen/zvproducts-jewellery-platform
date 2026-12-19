import Link from "next/link";
import { availability, availabilityLabel, formatPrice, type ProductView } from "@/lib/products";
import { SITE } from "@/lib/site";

export function StockBadge({ product, className = "" }: { product: ProductView; className?: string }) {
  const state = availability(product);
  const tone =
    state === "out_of_stock"
      ? "border-[color:var(--color-rule)] text-taupe-light"
      : state === "last_piece"
        ? "border-lacquer/45 text-lacquer"
        : state === "low_stock"
          ? "border-gold/50 text-gold-dark"
          : "border-[color:var(--color-rule)] text-gold-dark";
  return (
    <span
      className={`inline-flex items-center gap-2 border px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] ${tone} ${className}`}
    >
      <span
        aria-hidden="true"
        className="inline-block h-1.5 w-1.5 rounded-full"
        style={{
          background:
            state === "out_of_stock"
              ? "#8c8279"
              : state === "last_piece"
                ? "#7A1F2B"
                : state === "low_stock"
                  ? "#A8823C"
                  : "#2f6b45",
        }}
      />
      {availabilityLabel(product)}
    </span>
  );
}

export function ProductCard({ product, delay = 0 }: { product: ProductView; delay?: number }) {
  return (
    <article
      className="group flex flex-col border-t border-[color:var(--color-rule)] pt-5"
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      <div className="relative overflow-hidden bg-satin">
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className="aspect-[4/5] w-full object-cover transition-transform duration-[700ms] ease-[cubic-bezier(.22,.8,.24,1)] group-hover:scale-[1.04]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/25 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
        <div className="absolute left-3 top-3">
          <StockBadge product={product} className="bg-paper/90" />
        </div>
      </div>

      <div className="mt-4 flex items-start justify-between gap-4">
        <div>
          <p className="eyebrow">{product.category}</p>
          <h3 className="mt-1.5 font-display text-[24px] leading-tight text-ink">{product.name}</h3>
        </div>
        <p className="tnum shrink-0 pt-1 font-display text-[22px] text-ink">{formatPrice(product.price)}</p>
      </div>

      <p className="mt-2 text-[13.5px] leading-relaxed text-taupe">
        {product.material}
        {product.colors.length ? ` · ${product.colors.join(", ")}` : ""}
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        <Link href={`/collections?product=${product.slug}`} className="btn btn-ghost h-[40px] px-4 text-[10px]">
          Product details
        </Link>
        <Link
          href={`/contact?product=${encodeURIComponent(product.name)}`}
          className="btn h-[40px] border border-gold/50 px-4 text-[10px] text-gold-dark transition-colors hover:bg-gold hover:text-ink"
        >
          Enquire
        </Link>
      </div>
    </article>
  );
}

export function ContactStrip() {
  return (
    <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-[13px]">
      <a href={SITE.phoneHref} className="tnum group inline-flex items-center gap-2 text-ink">
        <span className="h-px w-6 bg-gold transition-all duration-300 group-hover:w-10" />
        {SITE.phoneDisplay}
      </a>
      <a href={SITE.emailHref} className="group inline-flex items-center gap-2 text-ink">
        <span className="h-px w-6 bg-gold transition-all duration-300 group-hover:w-10" />
        {SITE.email}
      </a>
      <a
        href={SITE.instagramUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="group inline-flex items-center gap-2 text-ink"
      >
        <span className="h-px w-6 bg-gold transition-all duration-300 group-hover:w-10" />
        {SITE.instagramHandle}
      </a>
      <a
        href={SITE.whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="group inline-flex items-center gap-2 text-lacquer"
      >
        <span className="h-px w-6 bg-lacquer/60 transition-all duration-300 group-hover:w-10" />
        WhatsApp enquiry
      </a>
    </div>
  );
}
