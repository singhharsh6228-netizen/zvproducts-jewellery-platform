"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { availabilityLabel, formatPrice, type ProductView } from "@/lib/products";
import { StockBadge } from "@/components/ProductBits";
import { SITE } from "@/lib/site";

type Category = { slug: string; name: string };

const SORTS = [
  { key: "featured", label: "Featured" },
  { key: "price-asc", label: "Price · low to high" },
  { key: "price-desc", label: "Price · high to low" },
  { key: "name", label: "Name · A to Z" },
  { key: "stock", label: "Availability" },
] as const;

export default function ProductLedger({
  products,
  categories,
}: {
  products: ProductView[];
  categories: Category[];
}) {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("all");
  const [sort, setSort] = useState<(typeof SORTS)[number]["key"]>("featured");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [activeId, setActiveId] = useState<number | null>(null);
  const [openId, setOpenId] = useState<number | null>(null);

  useEffect(() => {
    const slug = new URLSearchParams(window.location.search).get("product");
    if (!slug) return;
    const match = products.find((p) => p.slug === slug);
    if (match) {
      setActiveId(match.id);
      setOpenId(match.id);
      window.setTimeout(() => {
        document.getElementById(`row-${match.id}`)?.scrollIntoView({ block: "center", behavior: "smooth" });
      }, 120);
    }
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = products.filter((p) => {
      if (cat !== "all" && p.categorySlug !== cat) return false;
      if (onlyAvailable && p.stock <= 0) return false;
      if (!q) return true;
      return `${p.name} ${p.category} ${p.material} ${p.colors.join(" ")} ${p.description}`
        .toLowerCase()
        .includes(q);
    });

    list = [...list].sort((a, b) => {
      switch (sort) {
        case "price-asc":
          return a.price - b.price;
        case "price-desc":
          return b.price - a.price;
        case "name":
          return a.name.localeCompare(b.name);
        case "stock":
          return b.stock - a.stock;
        default:
          return Number(b.featured) - Number(a.featured) || a.id - b.id;
      }
    });
    return list;
  }, [products, query, cat, sort, onlyAvailable]);

  const active = filtered.find((p) => p.id === activeId) ?? filtered[0] ?? null;

  return (
    <div>
      {/* CONTROLS */}
      <div className="border-y border-[color:var(--color-rule)] bg-paper">
        <div className="mx-auto flex max-w-[1320px] flex-col gap-5 px-5 py-6 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-3">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="text-gold">
              <circle cx="7" cy="7" r="5.2" stroke="currentColor" strokeWidth="1.3" />
              <path d="M11 11l4 4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, material, colour…"
              aria-label="Search products"
              className="field w-full max-w-[320px] border-b-0 py-1"
            />
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setCat("all")}
                className={`px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] transition-colors ${
                  cat === "all" ? "bg-ink text-paper" : "text-taupe hover:text-ink"
                }`}
              >
                All
              </button>
              {categories.map((c) => (
                <button
                  key={c.slug}
                  onClick={() => setCat(c.slug)}
                  className={`px-3 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] transition-colors ${
                    cat === c.slug ? "bg-ink text-paper" : "text-taupe hover:text-ink"
                  }`}
                >
                  {c.name}
                </button>
              ))}
            </div>

            <label className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-taupe">
              <input
                type="checkbox"
                checked={onlyAvailable}
                onChange={(e) => setOnlyAvailable(e.target.checked)}
                className="h-3.5 w-3.5 accent-[#A8823C]"
              />
              In stock only
            </label>

            <label className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-taupe">
              Sort
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value as typeof sort)}
                className="border-b border-[color:var(--color-rule)] bg-transparent py-1 text-[11px] uppercase tracking-[0.12em] text-ink focus:outline-none"
              >
                {SORTS.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1320px] px-5 pb-24 pt-12 sm:px-8">
        <p className="tnum text-[11px] font-semibold uppercase tracking-[0.18em] text-taupe-light">
          {filtered.length} of {products.length} products shown
        </p>

        <div className="mt-8 grid gap-14 lg:grid-cols-[1.35fr_0.65fr]">
          {/* LEDGER */}
          <div>
            <div className="hidden grid-cols-[42px_minmax(0,2.1fr)_minmax(0,1.3fr)_minmax(0,1.2fr)_110px] gap-4 border-b border-[color:var(--color-rule)] pb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-taupe-light lg:grid">
              <span>No.</span>
              <span>Product</span>
              <span>Material</span>
              <span>Colours</span>
              <span className="text-right">Price</span>
            </div>

            <div className="hidden lg:block">
              {filtered.map((p, i) => {
                const isOpen = openId === p.id;
                return (
                  <div
                    key={p.id}
                    id={`row-${p.id}`}
                    onMouseEnter={() => setActiveId(p.id)}
                    onFocus={() => setActiveId(p.id)}
                    className={`ledger-row border-b border-[color:var(--color-rule)] ${
                      activeId === p.id ? "bg-[rgba(168,130,60,0.07)]" : ""
                    }`}
                  >
                    <div
                      role="button"
                      tabIndex={0}
                      aria-label={`View product ${p.name}`}
                      onClick={() => {
                        setActiveId(p.id);
                        setOpenId(isOpen ? null : p.id);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setActiveId(p.id);
                          setOpenId(isOpen ? null : p.id);
                        }
                      }}
                      className="grid cursor-pointer grid-cols-[42px_minmax(0,2.1fr)_minmax(0,1.3fr)_minmax(0,1.2fr)_110px] items-center gap-4 py-5 pl-3 pr-2"
                    >
                      <span className="tnum font-display text-[15px] text-gold">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span>
                        <span className="block font-display text-[21px] leading-tight text-ink">{p.name}</span>
                        <span className="mt-1 block text-[11px] uppercase tracking-[0.16em] text-taupe-light">
                          {p.category}
                        </span>
                      </span>
                      <span className="text-[12.5px] leading-relaxed text-taupe">{p.material || "—"}</span>
                      <span className="text-[12.5px] leading-relaxed text-taupe">
                        {p.colors.length ? p.colors.join(", ") : "—"}
                      </span>
                      <span className="tnum text-right font-display text-[19px] text-ink">
                        {formatPrice(p.price)}
                      </span>
                    </div>

                    <div
                      className="grid transition-[grid-template-rows] duration-300 ease-[cubic-bezier(.22,.8,.24,1)]"
                      style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
                    >
                      <div className="overflow-hidden">
                        <div className="flex flex-wrap items-center gap-3 pb-6 pl-[54px] pr-2">
                          <StockBadge product={p} />
                          <Link href={`/contact?product=${encodeURIComponent(p.name)}`} className="btn btn-solid h-[38px] px-4 text-[10px]">
                            Enquire about this piece
                          </Link>
                          <a
                            href={SITE.whatsappUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn btn-ghost h-[38px] px-4 text-[10px]"
                          >
                            WhatsApp
                          </a>
                          <p className="max-w-[52ch] text-[12.5px] leading-[1.75] text-taupe">{p.description}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* MOBILE CARDS */}
            <div className="grid gap-8 sm:grid-cols-2 lg:hidden">
              {filtered.map((p) => (
                <article key={p.id} className="border-t border-[color:var(--color-rule)] pt-4">
                  <img src={p.image} alt={p.name} loading="lazy" className="aspect-[4/5] w-full object-cover" />
                  <div className="mt-3 flex items-start justify-between gap-3">
                    <div>
                      <p className="eyebrow">{p.category}</p>
                      <h3 className="mt-1 font-display text-[21px] leading-tight text-ink">{p.name}</h3>
                    </div>
                    <p className="tnum font-display text-[19px] text-ink">{formatPrice(p.price)}</p>
                  </div>
                  <p className="mt-2 text-[12.5px] leading-relaxed">
                    {p.material}
                    {p.colors.length ? ` · ${p.colors.join(", ")}` : ""}
                  </p>
                  <div className="mt-3">
                    <StockBadge product={p} />
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link href={`/contact?product=${encodeURIComponent(p.name)}`} className="btn btn-solid h-[38px] px-4 text-[10px]">
                      Enquire
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            {filtered.length === 0 ? (
              <div className="border border-[color:var(--color-rule)] bg-satin/50 p-10 text-center">
                <p className="font-display text-[24px] text-ink">No products match that search.</p>
                <p className="mt-3 text-[13.5px]">
                  Try a different material, colour or category — or ask the AI jewellery expert what is
                  currently listed.
                </p>
                <div className="mt-6 flex justify-center gap-3">
                  <button
                    onClick={() => {
                      setQuery("");
                      setCat("all");
                      setOnlyAvailable(false);
                    }}
                    className="btn btn-ghost"
                  >
                    Reset filters
                  </button>
                  <Link href="/ai" className="btn btn-solid">
                    Ask the AI expert
                  </Link>
                </div>
              </div>
            ) : null}
          </div>

          {/* STICKY PLATE */}
          <aside className="hidden lg:block">
            <div className="sticky top-24">
              {active ? (
                <div key={active.id} className="border border-[color:var(--color-rule)] bg-satin/50">
                  <img src={active.image} alt={active.name} className="aspect-[4/5] w-full object-cover" />
                  <div className="p-6">
                    <p className="eyebrow">{active.category}</p>
                    <h3 className="mt-2 font-display text-[30px] leading-tight text-ink">{active.name}</h3>
                    <p className="tnum mt-3 font-display text-[26px] text-gold-dark">{formatPrice(active.price)}</p>

                    <dl className="mt-5 space-y-2.5 text-[12.5px]">
                      <div className="flex justify-between gap-4 border-b border-[color:var(--color-rule)] pb-2">
                        <dt className="text-taupe-light">Material</dt>
                        <dd className="text-right text-ink">{active.material || "Not specified"}</dd>
                      </div>
                      <div className="flex justify-between gap-4 border-b border-[color:var(--color-rule)] pb-2">
                        <dt className="text-taupe-light">Colours</dt>
                        <dd className="text-right text-ink">
                          {active.colors.length ? active.colors.join(", ") : "Not specified"}
                        </dd>
                      </div>
                      {active.sizes.length ? (
                        <div className="flex justify-between gap-4 border-b border-[color:var(--color-rule)] pb-2">
                          <dt className="text-taupe-light">Sizes</dt>
                          <dd className="text-right text-ink">{active.sizes.join(", ")}</dd>
                        </div>
                      ) : null}
                    </dl>

                    <p className="mt-4 text-[12.5px] leading-[1.8]">{active.description}</p>

                    <div className="mt-5">
                      <StockBadge product={active} />
                    </div>

                    <div className="mt-6 flex flex-col gap-2">
                      <Link href={`/contact?product=${encodeURIComponent(active.name)}`} className="btn btn-solid">
                        Enquire about this piece
                      </Link>
                      <Link href="/ai" className="btn btn-ghost">
                        Ask the AI expert
                      </Link>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="border border-dashed border-[color:var(--color-rule)] p-10 text-center text-[13px] text-taupe-light">
                  Hover a row to see the piece here.
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
