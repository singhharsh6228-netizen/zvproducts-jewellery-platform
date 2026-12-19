import { db } from "@/db";
import { enquiries, products } from "@/db/schema";
import { cleanText, rateLimit, requestKey } from "@/lib/ratelimit";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const limit = rateLimit(requestKey(request, "enquiries"), 8, 10 * 60 * 1000);
  if (!limit.ok) {
    return Response.json(
      { ok: false, error: "Too many enquiries from this connection. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Invalid request body." }, { status: 400 });
  }

  const name = cleanText(body.name, 120);
  const phone = cleanText(body.phone, 32);
  const email = cleanText(body.email, 160);
  const productName = cleanText(body.product, 160);
  const message = cleanText(body.message, 2000);

  if (name.length < 2) return Response.json({ ok: false, error: "Please enter your name." }, { status: 400 });
  if (!/^[0-9+\-\s()]{8,}$/.test(phone)) {
    return Response.json({ ok: false, error: "Please enter a valid phone number." }, { status: 400 });
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ ok: false, error: "Please enter a valid email address." }, { status: 400 });
  }
  if (message.length < 8) {
    return Response.json({ ok: false, error: "Please include a short message." }, { status: 400 });
  }

  let productId: number | null = null;
  if (productName) {
    const rows = await db.select().from(products).where(eq(products.name, productName)).limit(1);
    productId = rows[0]?.id ?? null;
  }

  const inserted = await db
    .insert(enquiries)
    .values({ name, phone, email, productId, productName, message, status: "new" })
    .returning({ id: enquiries.id });

  return Response.json({ ok: true, reference: inserted[0]?.id ?? 0 });
}

export async function GET() {
  return Response.json(
    { ok: false, error: "Enquiries are only visible to authorised administrators." },
    { status: 401 },
  );
}


