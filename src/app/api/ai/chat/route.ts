import { asc } from "drizzle-orm";
import { db } from "@/db";
import { aiLogs, knowledgeArticles } from "@/db/schema";
import {
  catalogueDigest,
  detectLanguage,
  formatPrice,
  matchProducts,
  availabilityLabel,
  getCatalog,
  type ProductView,
} from "@/lib/catalog";
import { askGemini, type GeminiMessage } from "@/lib/gemini";
import { cleanText, rateLimit, requestKey } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

const SYSTEM_RULES = `You are the ZVPRODUCTS AI Jewellery Expert - a jewellery knowledge expert, product information assistant, customer support assistant, product recommendation assistant, shopping guide and jewellery care advisor for the ZVPRODUCTS jewellery business.

PERSONALITY
- Professional, friendly, intelligent, patient, knowledgeable, customer-focused and accurate.
- Warm but never salesy. Short, clear answers. Use the customer's language.

LANGUAGE
- Reply in the language the customer used: English, Hindi (Devanagari) or Hinglish (Roman Hindi mixed with English).
- If the customer writes in Hinglish, reply in Hinglish.

PRODUCT RULES - THE MOST IMPORTANT PART
- The ONLY products you may mention are those in the LIVE_CATALOGUE JSON below. These are real ZVPRODUCTS records.
- Never invent products, prices, colours, materials, stock, sizes, offers, discounts, certifications or delivery promises.
- Never guess a price or specification. If something is not in the catalogue, say clearly that it is not listed and offer to ask the business directly.
- Prices are in Indian Rupees (INR) and must be quoted exactly as given in price_inr.
- When recommending, quote the exact name and price from the catalogue and mention current availability.
- If an item is out of stock, say so honestly and suggest a listed alternative if one exists.
- Product material/colour information is "verified" only because it is recorded in the catalogue. Never claim an item is genuine gold, genuine silver or diamond.

JEWELLERY KNOWLEDGE
- Use the KNOWLEDGE_BASE section for educational questions (gold purity and karats, sterling silver, diamond cut/clarity/colour/carat, plating, finishing, care, manufacturing).
- Always state that this is general jewellery education, separate from the verified specification of any ZVPRODUCTS item.

BUSINESS DETAILS
- Business: ZVPRODUCTS, jewellery business, approximately 2 years of experience.
- Phone: 9911009523. Email: velvora.support99@gmail.com. Instagram: @zv.products (https://www.instagram.com/zv.products/).
- For price confirmation, orders or anything unverified, invite the customer to call, WhatsApp, email or send an enquiry on the website.

FORMAT
- Plain text. Short paragraphs. Use "- " bullet lines when listing more than three items.`;

function buildKnowledgeBase(question: string) {
  return { question };
}

export async function POST(request: Request) {
  const limit = rateLimit(requestKey(request, "ai"), 25, 5 * 60 * 1000);
  if (!limit.ok) {
    return Response.json(
      { ok: false, error: "Too many questions in a short time. Please wait a moment and try again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  let body: { messages?: { role?: string; text?: string }[] };
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  const rawMessages = Array.isArray(body.messages) ? body.messages.slice(-8) : [];
  const messages: GeminiMessage[] = rawMessages
    .map((m) => ({
      role: m?.role === "model" || m?.role === "assistant" ? ("model" as const) : ("user" as const),
      text: cleanText(m?.text, 1200),
    }))
    .filter((m) => m.text.length > 0);

  const lastUser = [...messages].reverse().find((m) => m.role === "user");
  if (!lastUser) {
    return Response.json({ ok: false, error: "Please ask a question." }, { status: 400 });
  }

  const catalog = await getCatalog();
  const { intent, matches, notes } = matchProducts(catalog, lastUser.text);
  const language = detectLanguage(lastUser.text);

  // Knowledge retrieval: the most relevant published articles for this question.
  const articles = await db
    .select()
    .from(knowledgeArticles)
    .orderBy(asc(knowledgeArticles.section), asc(knowledgeArticles.sortOrder));
  const questionWords = lastUser.text.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 3);
  const ranked = [...articles]
    .map((a) => {
      const hay = `${a.title} ${a.summary} ${a.body}`.toLowerCase();
      const score = questionWords.reduce((acc, w) => acc + (hay.includes(w) ? 1 : 0), 0);
      return { a, score };
    })
    .sort((x, y) => y.score - x.score)
    .slice(0, 8)
    .map((r) => ({
      section: r.a.section,
      title: r.a.title,
      summary: r.a.summary,
      body: r.a.body.slice(0, 700),
    }));

  const system = `${SYSTEM_RULES}

LIVE_CATALOGUE (the only real products; source of truth for price, colour, material and stock):
${JSON.stringify(catalogueDigest(catalog))}

CURRENTLY MATCHED_TO_THE_QUESTION (use these when recommending):
${JSON.stringify(matches.map((p) => ({ id: p.id, name: p.name, price_inr: p.price, availability: availabilityLabel(p) })))}

KNOWLEDGE_BASE (general jewellery education only):
${JSON.stringify(ranked)}

LANGUAGE_TO_USE: ${language}`;

  const gemini = await askGemini(system, messages);

  if (gemini.ok) {
    await logAnswer(lastUser.text, gemini.text, "gemini", language, matches);
    return Response.json({
      ok: true,
      answer: gemini.text,
      mode: "gemini",
      model: gemini.model,
      language,
      notes,
      products: matches.map(publicProduct),
    });
  }

  const local = localAnswer(lastUser.text, matches, catalog, notes, gemini.error);
  await logAnswer(lastUser.text, local, "local", language, matches);
  return Response.json({
    ok: true,
    answer: local,
    mode: "local",
    language,
    notes: [...notes, gemini.error],
    products: matches.map(publicProduct),
  });
}

function publicProduct(p: ProductView) {
  return {
    id: p.id,
    slug: p.slug,
    name: p.name,
    category: p.category,
    price: p.price,
    material: p.material,
    colors: p.colors,
    stock: p.stock,
    availability: availabilityLabel(p),
    image: p.image,
    description: p.description,
  };
}

async function logAnswer(
  question: string,
  answer: string,
  mode: string,
  language: string,
  matches: ProductView[],
) {
  try {
    await db.insert(aiLogs).values({
      question: question.slice(0, 1200),
      answer: answer.slice(0, 4000),
      mode,
      language,
      matchedIds: matches.map((m) => m.id),
    });
  } catch {
    // logging must never break the assistant
  }
}

/**
 * Deterministic fallback used only when the Google Gemini endpoint is unavailable.
 * It is grounded strictly on the same live catalogue and says so openly.
 */
function localAnswer(
  question: string,
  matches: ProductView[],
  catalog: ProductView[],
  notes: string[],
  reason: string,
) {
  const q = question.toLowerCase();
  const out: string[] = [];

  out.push(
    "I am answering from the live ZVPRODUCTS catalogue right now (the Google Gemini model is not connected on this server, so this reply is generated from our product records and jewellery knowledge base directly).",
  );

  if (matches.length) {
    out.push("Here is what the live catalogue shows for your question:");
    out.push(
      matches
        .map(
          (p) =>
            `- ${p.name} (${p.category}) — ${formatPrice(p.price)} · ${p.material || "material not specified"}${
              p.colors.length ? ` · ${p.colors.join(", ")}` : ""
            } · ${availabilityLabel(p)}`,
        )
        .join("\n"),
    );
    out.push("I can share the full description and an enquiry link for any of these.");
  } else {
    out.push(
      "I could not find a product matching that in our catalogue. I will not guess an item or a price — you can ask the business directly on 9911009523 and we will confirm what is available.",
    );
    out.push(
      `What we currently have listed: ${catalog
        .slice(0, 6)
        .map((p) => `${p.name} at ${formatPrice(p.price)}`)
        .join(", ")}.`,
    );
  }

  if (notes.length) out.push(notes.join(" · "));

  // Specifications the catalogue does not record must never be claimed.
  const claims = [
    "platinum",
    "real gold",
    "solid gold",
    "pure gold",
    "24k",
    "22k gold",
    "18k gold",
    "real diamond",
    "natural diamond",
    "solid silver",
    "hallmark",
    "certified",
  ];
  const unrecorded = claims.filter(
    (term) =>
      q.includes(term) &&
      !catalog.some((p) => `${p.material} ${p.description}`.toLowerCase().includes(term)),
  );
  if (unrecorded.length) {
    out.push(
      `Please note: none of our listed products are recorded as ${unrecorded.join(
        ", ",
      )}. I cannot confirm that specification for any ZVPRODUCTS item, so I will not describe a product that way. Ask the business on 9911009523 and we will confirm the exact material of the piece you are interested in.`,
    );
  }

  if (/difference|18k|22k|24k|925|sterling|karat|purity|manufactur|care|maintain|clean/.test(q)) {
    out.push(
      "General jewellery education (not a specification of any ZVPRODUCTS item): karat measures gold purity — 24K is pure gold, 22K is about 91.6% gold and 18K is 75% gold; higher karat is softer and richer in colour, lower karat is harder and better for stone setting. Sterling silver is 92.5% silver, marked 925. Our Jewellery Knowledge page explains these in full detail.",
    );
  }

  out.push(
    "For anything that needs verification, please call 9911009523, message us on WhatsApp, email velvora.support99@gmail.com or send an enquiry on the contact page.",
  );

  return out.join("\n\n");
}

export const _buildKnowledgeBase = buildKnowledgeBase;
