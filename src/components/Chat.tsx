"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/products";
import { SITE } from "@/lib/site";

type AiProduct = {
  id: number;
  slug: string;
  name: string;
  category: string;
  price: number;
  material: string;
  colors: string[];
  stock: number;
  availability: string;
  image: string;
  description: string;
};

type Message = {
  role: "user" | "assistant";
  text: string;
  products?: AiProduct[];
  notes?: string[];
  mode?: string;
};

const SUGGESTIONS = [
  "What jewellery collections are available?",
  "Show me something under ₹2,000",
  "Which colours are available in earrings?",
  "Is there anything in stock today?",
  "What is the difference between 18K and 22K gold?",
  "How do I maintain artificial jewellery?",
  "Suggest something suitable for gifting",
];

function RichText({ text }: { text: string }) {
  const blocks = text.split(/\n\n+/);
  return (
    <div className="space-y-3">
      {blocks.map((block, i) => {
        const lines = block.split("\n").filter((l) => l.trim().length);
        const isList = lines.every((l) => /^\s*([-•*\d]+[.)]?\s+)/.test(l));
        if (isList) {
          return (
            <ul key={i} className="space-y-1.5 pl-1">
              {lines.map((line, j) => (
                <li key={j} className="flex gap-2.5 text-[13.5px] leading-[1.75]">
                  <span aria-hidden="true" className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-gold" />
                  <span>{line.replace(/^\s*([-•*\d]+[.)]?\s+)/, "")}</span>
                </li>
              ))}
            </ul>
          );
        }
        return (
          <p key={i} className="text-[13.5px] leading-[1.8]">
            {block}
          </p>
        );
      })}
    </div>
  );
}

export default function Chat({ initialQuestion }: { initialQuestion?: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const listRef = useRef<HTMLDivElement | null>(null);
  const started = useRef(false);

  async function ask(question: string) {
    const q = question.trim();
    if (!q || busy) return;
    setError("");
    setInput("");
    const history = [...messages, { role: "user" as const, text: q }];
    setMessages(history);
    setBusy(true);
    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history.slice(-8).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "The assistant could not answer right now.");
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.answer,
          products: data.products ?? [],
          notes: data.notes ?? [],
          mode: data.mode,
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    if (initialQuestion) ask(initialQuestion);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuestion]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, busy]);

  return (
    <div className="border border-[color:var(--color-rule)] bg-paper">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[color:var(--color-rule)] px-6 py-5 sm:px-8">
        <div>
          <p className="eyebrow">ZVPRODUCTS AI jewellery expert</p>
          <p className="mt-2 text-[12.5px] text-taupe-light">
            Answers in English, Hindi and Hinglish · prices, colours and stock read live from our
            catalogue
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-2 border border-gold/40 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-gold-dark">
            <span className="h-1.5 w-1.5 rounded-full bg-[#2f6b45]" />
            Live catalogue
          </span>
        </div>
      </div>

      <div ref={listRef} className="max-h-[520px] min-h-[320px] space-y-6 overflow-y-auto px-6 py-8 sm:px-8">
        {messages.length === 0 ? (
          <div className="max-w-[62ch]">
            <h2 className="font-display text-[30px] leading-tight text-ink">
              Namaste — how can I help you today?
            </h2>
            <p className="mt-4 text-[13.5px] leading-[1.85]">
              I can tell you what collections are available, the price and colours of a specific
              piece, whether it is in stock, what material it is made from, how to care for it, and
              how jewellery is manufactured. I only recommend real ZVPRODUCTS products — if
              something is not in our catalogue, I will tell you honestly.
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => ask(s)}
                  className="border border-[color:var(--color-rule)] px-3.5 py-2 text-[11.5px] text-taupe transition-colors hover:border-gold hover:text-ink"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : ""}>
            {m.role === "user" ? (
              <p className="max-w-[70%] bg-ink px-5 py-3.5 text-[13.5px] leading-relaxed text-[#f2e9dc]">
                {m.text}
              </p>
            ) : (
              <div className="max-w-[92%]">
                {m.mode === "local" ? (
                  <p className="mb-3 border-l-2 border-gold/60 bg-[rgba(168,130,60,0.08)] px-4 py-2.5 text-[11px] leading-relaxed text-gold-dark">
                    Offline catalogue assistant — the Google Gemini model is not configured on this
                    server. The product information below still comes from the live database.
                  </p>
                ) : null}
                {m.mode === "gemini" ? (
                  <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-gold-dark">
                    Google Gemini · grounded on live catalogue
                  </p>
                ) : null}

                <RichText text={m.text} />

                {m.notes?.length ? (
                  <ul className="mt-3 space-y-1">
                    {m.notes.map((n, j) => (
                      <li key={j} className="text-[11px] uppercase tracking-[0.12em] text-taupe-light">
                        · {n}
                      </li>
                    ))}
                  </ul>
                ) : null}

                {m.products?.length ? (
                  <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {m.products.map((p) => (
                      <article key={p.id} className="border border-[color:var(--color-rule)] bg-satin/50">
                        <img src={p.image} alt={p.name} loading="lazy" className="aspect-[4/3] w-full object-cover" />
                        <div className="p-4">
                          <p className="eyebrow">{p.category}</p>
                          <h3 className="mt-1.5 font-display text-[20px] leading-tight text-ink">{p.name}</h3>
                          <p className="tnum mt-2 font-display text-[19px] text-gold-dark">{formatPrice(p.price)}</p>
                          <p className="mt-2 text-[11.5px] leading-relaxed text-taupe">
                            {p.material || "Material not specified"}
                            {p.colors.length ? ` · ${p.colors.join(", ")}` : ""}
                          </p>
                          <p
                            className={`mt-2 text-[10px] font-semibold uppercase tracking-[0.14em] ${
                              p.stock > 0 ? "text-[#2f6b45]" : "text-lacquer"
                            }`}
                          >
                            {p.availability}
                          </p>
                          <div className="mt-4 flex flex-wrap gap-2">
                            <Link
                              href={`/collections?product=${p.slug}`}
                              className="btn btn-ghost h-[34px] px-3 text-[9.5px]"
                            >
                              Product details
                            </Link>
                            <Link
                              href={`/contact?product=${encodeURIComponent(p.name)}`}
                              className="btn btn-solid h-[34px] px-3 text-[9.5px]"
                            >
                              Enquire
                            </Link>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : null}
              </div>
            )}
          </div>
        ))}

        {busy ? (
          <div className="flex items-center gap-3 text-[11px] uppercase tracking-[0.18em] text-taupe-light">
            <span className="flex gap-1">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold" />
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold [animation-delay:150ms]" />
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold [animation-delay:300ms]" />
            </span>
            Checking the live catalogue
          </div>
        ) : null}

        {error ? (
          <p role="alert" className="border-l-2 border-lacquer bg-lacquer/5 px-4 py-3 text-[12.5px] text-lacquer">
            {error}
          </p>
        ) : null}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
        className="flex flex-col gap-3 border-t border-[color:var(--color-rule)] px-6 py-5 sm:flex-row sm:items-center sm:px-8"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about a product, price, colour, stock, care or jewellery knowledge…"
          aria-label="Your question"
          className="field flex-1"
          maxLength={600}
        />
        <button type="submit" className="btn btn-solid shrink-0" disabled={busy || !input.trim()}>
          {busy ? "Sending…" : "Ask the expert"}
        </button>
      </form>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[color:var(--color-rule)] px-6 py-4 text-[11px] text-taupe-light sm:px-8">
        <span>Only real ZVPRODUCTS products are ever recommended.</span>
        <a href={SITE.phoneHref} className="tnum text-ink hover:text-gold-dark">
          Prefer a person? Call {SITE.phoneDisplay}
        </a>
        <Link href="/contact" className="text-ink hover:text-gold-dark">
          Send an enquiry
        </Link>
      </div>
    </div>
  );
}
