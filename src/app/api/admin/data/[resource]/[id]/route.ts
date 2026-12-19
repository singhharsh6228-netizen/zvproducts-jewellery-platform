import { eq } from "drizzle-orm";
import { db } from "@/db";
import { enquiries, knowledgeArticles, products, inventoryMovements } from "@/db/schema";
import { requireAdmin } from "@/lib/auth";
import { cleanText } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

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

export async function PATCH(request: Request, ctx: { params: Promise<{ resource: string; id: string }> }) {
  const { resource, id } = await ctx.params;
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const body = await request.json().catch(() => ({}));
  const recordId = num(id, 0);

  if (resource === "products") {
    const current = (await db.select().from(products).where(eq(products.id, recordId)).limit(1))[0];
    if (!current) return Response.json({ ok: false, error: "Product not found." }, { status: 404 });

    const nextStock = body.stock === undefined ? current.stock : Math.max(0, num(body.stock, current.stock));
    const updated = await db
      .update(products)
      .set({
        name: body.name === undefined ? current.name : cleanText(body.name, 160),
        price: body.price === undefined ? current.price : Math.max(0, num(body.price, current.price)),
        material: body.material === undefined ? current.material : cleanText(body.material, 200),
        colors: body.colors === undefined ? current.colors : strList(body.colors),
        sizes: body.sizes === undefined ? current.sizes : strList(body.sizes),
        description: body.description === undefined ? current.description : cleanText(body.description, 2000),
        image: body.image === undefined ? current.image : cleanText(body.image, 255),
        stock: nextStock,
        lowStockThreshold:
          body.lowStockThreshold === undefined
            ? current.lowStockThreshold
            : Math.max(1, num(body.lowStockThreshold, current.lowStockThreshold)),
        active: body.active === undefined ? current.active : body.active === true,
        featured: body.featured === undefined ? current.featured : body.featured === true,
        categoryId: body.categoryId === undefined ? current.categoryId : num(body.categoryId, current.categoryId),
        updatedAt: new Date(),
      })
      .returning();

    if (nextStock !== current.stock) {
      await db.insert(inventoryMovements).values({
        productId: recordId,
        delta: nextStock - current.stock,
        quantityAfter: nextStock,
        reason: "product-edit",
        note: "Stock changed while editing the product record",
      });
    }

    return Response.json({ ok: true, product: updated[0] });
  }

  if (resource === "enquiries") {
    const status = cleanText(body.status, 20) || "new";
    const updated = await db
      .update(enquiries)
      .set({ status })
      .where(eq(enquiries.id, recordId))
      .returning();
    return Response.json({ ok: true, enquiry: updated[0] });
  }

  if (resource === "knowledge") {
    const updated = await db
      .update(knowledgeArticles)
      .set({
        title: body.title === undefined ? undefined : cleanText(body.title, 200),
        section: body.section === undefined ? undefined : cleanText(body.section, 40),
        summary: body.summary === undefined ? undefined : cleanText(body.summary, 400),
        body: body.body === undefined ? undefined : cleanText(body.body, 6000),
        sortOrder: body.sortOrder === undefined ? undefined : num(body.sortOrder, 0),
        published: body.published === undefined ? undefined : body.published === true,
        updatedAt: new Date(),
      })
      .where(eq(knowledgeArticles.id, recordId))
      .returning();
    return Response.json({ ok: true, article: updated[0] });
  }

  return Response.json({ ok: false, error: "Unknown resource." }, { status: 404 });
}

export async function DELETE(_request: Request, ctx: { params: Promise<{ resource: string; id: string }> }) {
  const { resource, id } = await ctx.params;
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const recordId = num(id, 0);

  if (resource === "products") {
    await db.delete(products).where(eq(products.id, recordId));
    return Response.json({ ok: true });
  }
  if (resource === "enquiries") {
    await db.delete(enquiries).where(eq(enquiries.id, recordId));
    return Response.json({ ok: true });
  }
  if (resource === "knowledge") {
    await db.delete(knowledgeArticles).where(eq(knowledgeArticles.id, recordId));
    return Response.json({ ok: true });
  }
  return Response.json({ ok: false, error: "Unknown resource." }, { status: 404 });
}
