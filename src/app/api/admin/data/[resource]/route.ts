import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { asc, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  categories,
  enquiries,
  inventoryMovements,
  knowledgeArticles,
  products,
  aiLogs,
  settings,
} from "@/db/schema";
import { requireAdmin, setSetting } from "@/lib/auth";
import { availability, availabilityLabel, getCatalog } from "@/lib/catalog";
import { cleanText } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

const VALID_RESOURCES = new Set([
  "products",
  "inventory",
  "movements",
  "enquiries",
  "knowledge",
  "ai-logs",
  "stats",
  "settings",
  "upload",
]);

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function num(value: unknown, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function strList(value: unknown): string[] {
  if (Array.isArray(value)) return value.map((v) => cleanText(v, 60)).filter(Boolean);
  return cleanText(value, 300)
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
}

export async function GET(request: Request, ctx: { params: Promise<{ resource: string }> }) {
  const { resource } = await ctx.params;
  if (!VALID_RESOURCES.has(resource)) {
    return Response.json({ ok: false, error: "Unknown resource." }, { status: 404 });
  }

  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  if (resource === "stats") {
    return Response.json({
      ok: true,
      stats: await buildStats(),
      geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
    });
  }

  switch (resource) {
    case "products": {
      const rows = await db
        .select()
        .from(products)
        .innerJoin(categories, eq(products.categoryId, categories.id))
        .orderBy(asc(products.id));
      return Response.json({
        ok: true,
        products: rows.map((r) => ({
          ...r.products,
          categoryName: r.categories.name,
          categorySlug: r.categories.slug,
          availability: availabilityLabel({
            ...r.products,
            category: r.categories.name,
            categorySlug: r.categories.slug,
          }),
        })),
      });
    }
    case "categories": {
      return Response.json({ ok: true, categories: await db.select().from(categories) });
    }
    case "movements": {
      const rows = await db
        .select({
          id: inventoryMovements.id,
          productId: inventoryMovements.productId,
          productName: products.name,
          delta: inventoryMovements.delta,
          quantityAfter: inventoryMovements.quantityAfter,
          reason: inventoryMovements.reason,
          note: inventoryMovements.note,
          createdAt: inventoryMovements.createdAt,
        })
        .from(inventoryMovements)
        .leftJoin(products, eq(inventoryMovements.productId, products.id))
        .orderBy(desc(inventoryMovements.id))
        .limit(200);
      return Response.json({ ok: true, movements: rows });
    }
    case "enquiries": {
      const rows = await db.select().from(enquiries).orderBy(desc(enquiries.id)).limit(300);
      return Response.json({ ok: true, enquiries: rows });
    }
    case "knowledge": {
      const rows = await db.select().from(knowledgeArticles).orderBy(asc(knowledgeArticles.section), asc(knowledgeArticles.sortOrder));
      return Response.json({ ok: true, articles: rows });
    }
    case "ai-logs": {
      const rows = await db.select().from(aiLogs).orderBy(desc(aiLogs.id)).limit(200);
      return Response.json({ ok: true, logs: rows });
    }
    case "settings": {
      const rows = await db.select().from(settings);
      return Response.json({
        ok: true,
        settings: Object.fromEntries(rows.map((r) => [r.key, r.value])),
      });
    }
    default:
      return Response.json({ ok: false, error: "Unknown resource." }, { status: 404 });
  }
}

export async function POST(request: Request, ctx: { params: Promise<{ resource: string }> }) {
  const { resource } = await ctx.params;
  if (!VALID_RESOURCES.has(resource)) {
    return Response.json({ ok: false, error: "Unknown resource." }, { status: 404 });
  }

  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  if (resource === "upload") {
    const form = await request.formData().catch(() => null);
    const file = form?.get("file");
    if (!file || !(file instanceof File)) {
      return Response.json({ ok: false, error: "No file received." }, { status: 400 });
    }
    if (file.size > 6 * 1024 * 1024) {
      return Response.json({ ok: false, error: "Image must be under 6 MB." }, { status: 400 });
    }
    const ext = path.extname(file.name).toLowerCase();
    if (![".jpg", ".jpeg", ".png", ".webp"].includes(ext)) {
      return Response.json({ ok: false, error: "Only JPG, PNG or WEBP images are accepted." }, { status: 400 });
    }
    const dir = path.join(process.cwd(), "public", "uploads");
    await mkdir(dir, { recursive: true });
    const filename = `product-${Date.now()}-${Math.random().toString(36).slice(2, 8)}${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(path.join(dir, filename), buffer);
    return Response.json({ ok: true, url: `/uploads/${filename}` });
  }

  const body = await request.json().catch(() => ({}));

  switch (resource) {
    case "products": {
      const name = cleanText(body.name, 160);
      const price = num(body.price, 0);
      const stock = Math.max(0, num(body.stock, 0));
      if (name.length < 2) return Response.json({ ok: false, error: "Product name is required." }, { status: 400 });
      if (price < 0) return Response.json({ ok: false, error: "Price cannot be negative." }, { status: 400 });

      const categoryRows = await db.select().from(categories).orderBy(asc(categories.sortOrder));
      const category =
        categoryRows.find((c) => c.slug === body.categorySlug) ??
        categoryRows.find((c) => c.id === num(body.categoryId, 0)) ??
        categoryRows[0];
      if (!category) {
        return Response.json({ ok: false, error: "No category exists yet." }, { status: 400 });
      }

      const baseSlug = slugify(body.slug ? String(body.slug) : name) || `product-${Date.now()}`;
      const inserted = await db
        .insert(products)
        .values({
          slug: `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`,
          name,
          categoryId: category.id,
          price,
          material: cleanText(body.material, 200),
          colors: strList(body.colors),
          sizes: strList(body.sizes),
          description: cleanText(body.description, 2000),
          image: cleanText(body.image, 255),
          stock,
          lowStockThreshold: Math.max(1, num(body.lowStockThreshold, 2)),
          active: body.active !== false,
          featured: body.featured === true,
        })
        .returning();

      if (stock > 0) {
        await db.insert(inventoryMovements).values({
          productId: inserted[0].id,
          delta: stock,
          quantityAfter: stock,
          reason: "initial-stock",
          note: "Opening stock entered on product creation",
        });
      }

      return Response.json({ ok: true, product: inserted[0] });
    }

    case "inventory": {
      const productId = num(body.productId, 0);
      const productRows = await db.select().from(products).where(eq(products.id, productId)).limit(1);
      const product = productRows[0];
      if (!product) return Response.json({ ok: false, error: "Product not found." }, { status: 400 });

      const current = product.stock;
      const next =
        body.mode === "set" ? Math.max(0, num(body.quantity, current)) : Math.max(0, current + num(body.delta, 0));
      const delta = next - current;

      const updated = await db
        .update(products)
        .set({ stock: next, updatedAt: new Date() })
        .where(eq(products.id, productId))
        .returning();

      await db.insert(inventoryMovements).values({
        productId,
        delta,
        quantityAfter: next,
        reason: cleanText(body.reason, 40) || "adjustment",
        note: cleanText(body.note, 300),
      });

      const alerts: string[] = [];
      const after = updated[0];
      const state = availability({
        ...after,
        category: "",
        categorySlug: "",
      });
      if (state === "last_piece") alerts.push(`LAST PIECE: only 1 unit of "${after.name}" remains.`);
      if (state === "low_stock") alerts.push(`LOW STOCK: "${after.name}" has ${after.stock} unit(s) left.`);
      if (state === "out_of_stock") alerts.push(`OUT OF STOCK: "${after.name}" is now automatically marked unavailable.`);
      if (current === 0 && next > 0) alerts.push(`RESTOCKED: "${after.name}" is available again with ${next} unit(s).`);

      return Response.json({ ok: true, product: after, alerts, delta });
    }

    case "knowledge": {
      const title = cleanText(body.title, 200);
      if (title.length < 3) return Response.json({ ok: false, error: "Title is required." }, { status: 400 });
      const inserted = await db
        .insert(knowledgeArticles)
        .values({
          slug: `${slugify(title)}-${Math.random().toString(36).slice(2, 6)}`,
          section: cleanText(body.section, 40) || "general",
          title,
          summary: cleanText(body.summary, 400),
          body: cleanText(body.body, 6000),
          sortOrder: num(body.sortOrder, 0),
          published: body.published !== false,
          updatedAt: new Date(),
        })
        .returning();
      return Response.json({ ok: true, article: inserted[0] });
    }

    case "settings": {
      const key = cleanText(body.key, 64);
      const value = cleanText(body.value, 200);
      if (!key) return Response.json({ ok: false, error: "Key is required." }, { status: 400 });
      await setSetting(key, value);
      return Response.json({ ok: true });
    }

    default:
      return Response.json({ ok: false, error: "Unknown resource." }, { status: 404 });
  }
}

async function buildStats() {
  const catalog = await getCatalog(true);
  const low = catalog.filter((p) => p.stock > 0 && p.stock <= p.lowStockThreshold);
  const out = catalog.filter((p) => p.stock <= 0);
  const last = catalog.filter((p) => p.stock === 1);
  const enquiryCount = await db.select({ c: sql<number>`count(*)::int` }).from(enquiries);
  const newEnquiries = await db
    .select({ c: sql<number>`count(*)::int` })
    .from(enquiries)
    .where(eq(enquiries.status, "new"));
  const recentMovements = await db
    .select({
      id: inventoryMovements.id,
      productId: inventoryMovements.productId,
      productName: products.name,
      delta: inventoryMovements.delta,
      quantityAfter: inventoryMovements.quantityAfter,
      reason: inventoryMovements.reason,
      note: inventoryMovements.note,
      createdAt: inventoryMovements.createdAt,
    })
    .from(inventoryMovements)
    .leftJoin(products, eq(inventoryMovements.productId, products.id))
    .orderBy(desc(inventoryMovements.id))
    .limit(12);

  return {
    totalProducts: catalog.length,
    activeProducts: catalog.filter((p) => p.active).length,
    availableProducts: catalog.filter((p) => p.stock > 0).length,
    lowStock: low.map((p) => ({ id: p.id, name: p.name, stock: p.stock, threshold: p.lowStockThreshold })),
    lastPiece: last.map((p) => ({ id: p.id, name: p.name, stock: p.stock })),
    outOfStock: out.map((p) => ({ id: p.id, name: p.name, stock: p.stock })),
    totalEnquiries: enquiryCount[0]?.c ?? 0,
    newEnquiries: newEnquiries[0]?.c ?? 0,
    recentMovements,
  };
}

export const _categories = categories;
