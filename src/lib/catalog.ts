import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { categories, products } from "@/db/schema";
import type { ProductView } from "@/lib/products";

export * from "@/lib/products";

type Row = typeof products.$inferSelect & {
  categoryName: string;
  categorySlug: string;
};

async function loadRows(includeInactive: boolean): Promise<Row[]> {
  const rows = await db
    .select({
      id: products.id,
      slug: products.slug,
      name: products.name,
      categoryId: products.categoryId,
      price: products.price,
      material: products.material,
      colors: products.colors,
      sizes: products.sizes,
      description: products.description,
      image: products.image,
      stock: products.stock,
      lowStockThreshold: products.lowStockThreshold,
      active: products.active,
      featured: products.featured,
      createdAt: products.createdAt,
      updatedAt: products.updatedAt,
      categoryName: categories.name,
      categorySlug: categories.slug,
    })
    .from(products)
    .innerJoin(categories, eq(products.categoryId, categories.id))
    .orderBy(asc(categories.sortOrder), asc(products.id));

  return rows.filter((r) => includeInactive || r.active);
}

function toView(r: Row): ProductView {
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    category: r.categoryName,
    categorySlug: r.categorySlug,
    price: r.price,
    material: r.material,
    colors: r.colors ?? [],
    sizes: r.sizes ?? [],
    description: r.description,
    image: r.image,
    stock: r.stock,
    lowStockThreshold: r.lowStockThreshold,
    active: r.active,
    featured: r.featured,
  };
}

/** Live catalogue — always read from the database so admin edits show up immediately. */
export async function getCatalog(includeInactive = false): Promise<ProductView[]> {
  const rows = await loadRows(includeInactive);
  return rows.map(toView);
}
