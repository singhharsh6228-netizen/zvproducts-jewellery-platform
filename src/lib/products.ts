/**
 * Client-safe catalogue helpers: types, availability rules, pricing format,
 * intent parsing and database-grounded retrieval scoring.
 * This module must never import the database.
 */

export type ProductView = {
  id: number;
  slug: string;
  name: string;
  category: string;
  categorySlug: string;
  price: number;
  material: string;
  colors: string[];
  sizes: string[];
  description: string;
  image: string;
  stock: number;
  lowStockThreshold: number;
  active: boolean;
  featured: boolean;
};

export function availability(p: ProductView): "in_stock" | "last_piece" | "low_stock" | "out_of_stock" {
  if (p.stock <= 0) return "out_of_stock";
  if (p.stock === 1) return "last_piece";
  if (p.stock <= p.lowStockThreshold) return "low_stock";
  return "in_stock";
}

export function availabilityLabel(p: ProductView) {
  switch (availability(p)) {
    case "out_of_stock":
      return "Out of stock";
    case "last_piece":
      return "Last piece available";
    case "low_stock":
      return `Low stock — ${p.stock} left`;
    default:
      return `In stock — ${p.stock} available`;
  }
}

export function formatPrice(value: number) {
  return `₹${value.toLocaleString("en-IN")}`;
}

export type Intent = {
  budgetMax: number | null;
  budgetMin: number | null;
  categories: string[];
  colors: string[];
  materials: string[];
  wantsAvailable: boolean;
  wantsGift: boolean;
  education: boolean;
  language: "en" | "hi" | "hinglish";
};

const CATEGORY_WORDS: Record<string, string[]> = {
  necklaces: ["necklace", "neckless", "chain", "haar", "choker", "pendant set"],
  earrings: ["earring", "earings", "jhumka", "jhumki", "stud", "tops", "balis"],
  rings: ["ring", "anguthi", "cocktail ring", "solitaire"],
  bangles: ["bangle", "bangles", "kada", "chudi", "choodi", "bracelet", "kangan"],
  pendants: ["pendant", "locket", "love pendant"],
};

const COLOR_WORDS: Record<string, string[]> = {
  gold: ["gold", "golden", "sona", "sunehri", "gold tone", "gold-tone"],
  "rose gold": ["rose gold", "rose-gold", "pink gold"],
  silver: ["silver", "chandi", "oxidised", "oxidized", "rhodium"],
  pearl: ["pearl", "white", "moti", "ivory"],
  green: ["green", "hara", "emerald"],
  red: ["red", "maroon", "laal", "oxblood", "ruby"],
  black: ["black", "blackened", "kala"],
  blue: ["blue", "neel", "sapphire"],
};

const MATERIAL_WORDS: Record<string, string[]> = {
  brass: ["brass", "pital"],
  copper: ["copper", "tamba"],
  "stainless steel": ["stainless", "steel"],
  alloy: ["alloy", "metal", "base metal"],
  "925 silver": ["925", "sterling"],
  "gold plated": ["gold plated", "gold-plated", "plated", "plating"],
  "american diamond": ["american diamond", "ad", "cz", "cubic zirconia", "zircon"],
  crystal: ["crystal", "crystals", "bead", "beads"],
};

const HI_HINTS = [
  "kya", "hai", "kaise", "mujhe", "mera", "chahiye", "batao", "bata", "kaunsa",
  "wala", "ke liye", "mein", "ki", "ka", "kiya", "hain", "nahi", "acha", "theek",
  "price kitna", "kitne ka", "rs",
];
const EN_HINTS = [
  "what", "which", "how", "is", "are", "do", "does", "can", "please", "show",
  "tell", "price", "stock", "available", "the",
];

export function detectLanguage(text: string): "en" | "hi" | "hinglish" {
  const t = ` ${text.toLowerCase()} `;
  const devanagari = /[\u0900-\u097F]/.test(text);
  const hiScore = HI_HINTS.filter((w) => t.includes(` ${w}`)).length;
  const enScore = EN_HINTS.filter((w) => t.includes(` ${w} `)).length;
  if (devanagari) return "hi";
  if (hiScore >= 2) return "hinglish";
  if (enScore === 0 && hiScore >= 1) return "hinglish";
  return "en";
}

function numbersIn(text: string) {
  const out: number[] = [];
  const re = /(\d[\d,]*)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    const n = Number(m[1].replace(/,/g, ""));
    if (Number.isFinite(n) && n > 0) out.push(n);
  }
  return out;
}

export function parseIntent(raw: string): Intent {
  const q = raw.toLowerCase();
  const nums = numbersIn(q);
  let budgetMax: number | null = null;
  let budgetMin: number | null = null;

  const maxMatch = q.match(
    /(under|below|within|upto|up to|less than|tak|tk|budget of|budget|max|se)\s*(of\s*)?(₹|rs\.?)?\s*([\d,]+)/,
  );
  if (maxMatch) {
    budgetMax = Number(maxMatch[4].replace(/,/g, ""));
  }
  const minMatch = q.match(/(above|over|more than|starting from|start from|at least)\s*(₹|rs\.?)?\s*([\d,]+)/);
  if (minMatch) {
    budgetMin = Number(minMatch[3].replace(/,/g, ""));
  }
  if (budgetMax === null && nums.length && /₹|rs\.?|rupees|price|budget|tak/.test(q)) {
    budgetMax = Math.max(...nums);
  }

  const categoriesFound = Object.entries(CATEGORY_WORDS)
    .filter(([, words]) => words.some((w) => q.includes(w)))
    .map(([key]) => key);

  const colorsFound = Object.entries(COLOR_WORDS)
    .filter(([, words]) => words.some((w) => q.includes(w)))
    .map(([key]) => key);

  const materialsFound = Object.entries(MATERIAL_WORDS)
    .filter(([, words]) => words.some((w) => q.includes(w)))
    .map(([key]) => key);

  return {
    budgetMax: budgetMax && budgetMax > 0 ? budgetMax : null,
    budgetMin,
    categories: categoriesFound,
    colors: colorsFound,
    materials: materialsFound,
    wantsAvailable: /(in stock|available|availability|ready|turant|abhi)/.test(q),
    wantsGift: /(gift|birthday|anniversary|wedding|shadi|shaadi|return gift|present)/.test(q),
    education:
      /(difference|what is|what are|how is|how are|how do|how to|care|maintain|clean|purity|karat|manufactur|process|made|18k|22k|24k|925|sterling|zircon|plating|explain|tell me about)/.test(
        q,
      ),
    language: detectLanguage(raw),
  };
}

export type MatchResult = {
  intent: Intent;
  matches: ProductView[];
  notes: string[];
};

/** Database-grounded retrieval. Only products that really exist in the catalogue are returned. */
export function matchProducts(catalog: ProductView[], raw: string): MatchResult {
  const intent = parseIntent(raw);
  const q = raw.toLowerCase();
  const notes: string[] = [];

  const scored = catalog.map((p) => {
    let score = 0;
    const hay = `${p.name} ${p.category} ${p.material} ${p.colors.join(" ")} ${p.description}`.toLowerCase();
    if (intent.categories.includes(p.categorySlug)) score += 6;
    if (intent.colors.some((c) => hay.includes(c))) score += 4;
    if (intent.materials.some((m) => hay.includes(m))) score += 3;
    if (intent.wantsGift && /(gift|set|pair|festive|wedding)/.test(hay)) score += 2;
    if (p.featured) score += 1;
    for (const token of q.split(/[^a-z0-9]+/).filter((t) => t.length > 3)) {
      if (hay.includes(token)) score += 1.5;
    }
    return { p, score };
  });

  let pool = scored;
  if (intent.budgetMax !== null) {
    const max = intent.budgetMax;
    const within = pool.filter((s) => s.p.price <= max);
    if (within.length) {
      pool = within;
      notes.push(`Budget filter applied: up to ₹${max.toLocaleString("en-IN")}`);
    } else {
      notes.push(`No item is listed at or below ₹${max.toLocaleString("en-IN")}`);
    }
  }
  if (intent.budgetMin !== null) {
    const min = intent.budgetMin;
    const above = pool.filter((s) => s.p.price >= min);
    if (above.length) pool = above;
  }
  if (intent.colors.length) {
    const coloured = pool.filter((s) =>
      intent.colors.some((c) => `${s.p.name} ${s.p.colors.join(" ")} ${s.p.material}`.toLowerCase().includes(c)),
    );
    if (coloured.length) {
      pool = coloured;
      notes.push(`Colour filter applied: ${intent.colors.join(", ")}`);
    }
  }
  if (intent.categories.length) {
    const cat = pool.filter((s) => intent.categories.includes(s.p.categorySlug));
    if (cat.length) {
      pool = cat;
      notes.push(`Category filter applied: ${intent.categories.join(", ")}`);
    }
  }
  if (intent.wantsAvailable) {
    const available = pool.filter((s) => s.p.stock > 0);
    if (available.length) {
      pool = available;
      notes.push("Showing only items currently in stock");
    }
  }

  const sorted = [...pool].sort((a, b) => b.score - a.score || a.p.price - b.p.price);
  return { intent, matches: sorted.slice(0, 6).map((s) => s.p), notes };
}

/** Real companion items from the same catalogue — never invented pairings. */
export function matchingItems(catalog: ProductView[], product: ProductView, limit = 3) {
  return catalog
    .filter((p) => p.id !== product.id)
    .map((p) => {
      let score = 0;
      if (p.categorySlug === product.categorySlug) score += 2;
      if (p.colors.some((c) => product.colors.includes(c))) score += 3;
      if (Math.abs(p.price - product.price) < Math.max(800, product.price * 0.35)) score += 1;
      return { p, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.p);
}

/** Plain-text digest of the live catalogue used to ground the AI. */
export function catalogueDigest(catalog: ProductView[]) {
  return catalog.map((p) => ({
    id: p.id,
    name: p.name,
    category: p.category,
    price_inr: p.price,
    material: p.material || "not specified",
    colours: p.colors,
    sizes: p.sizes,
    stock: p.stock,
    availability: availabilityLabel(p),
    description: p.description,
  }));
}
