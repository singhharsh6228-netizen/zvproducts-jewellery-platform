import { createHmac, randomBytes, timingSafeEqual } from "crypto";
import { cookies, headers } from "next/headers";
import { and, eq, gt } from "drizzle-orm";
import { db } from "@/db";
import { adminSessions, settings, webAuthnChallenges, webAuthnCredentials } from "@/db/schema";

export const SESSION_COOKIE = "zv_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7;

/**
 * Session signing key. Never hardcoded: taken from SESSION_SECRET when provided.
 * When it is missing we generate an ephemeral key for the process lifetime, which
 * simply means existing sessions are dropped after a restart.
 */
const signingKey =
  process.env.SESSION_SECRET || randomBytes(32).toString("hex");

if (!process.env.SESSION_SECRET) {
  console.warn(
    "[zvproducts] SESSION_SECRET is not set - using an ephemeral signing key. Set SESSION_SECRET in the environment for sessions to survive a restart.",
  );
}

function sign(value: string) {
  return createHmac("sha256", signingKey).update(value).digest("base64url");
}

export function issueSessionToken(sessionId: string) {
  return `${sessionId}.${sign(sessionId)}`;
}

export function readSessionToken(token: string | undefined): string | null {
  if (!token) return null;
  const dot = token.lastIndexOf(".");
  if (dot <= 0) return null;
  const id = token.slice(0, dot);
  const mac = token.slice(dot + 1);
  const expected = sign(id);
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  return id;
}

export async function createSession() {
  const id = randomBytes(24).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);
  await db.insert(adminSessions).values({ id, expiresAt });
  const jar = await cookies();
  jar.set(SESSION_COOKIE, issueSessionToken(id), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: expiresAt,
  });
  return id;
}

export async function destroySession() {
  const jar = await cookies();
  const raw = jar.get(SESSION_COOKIE)?.value;
  const id = readSessionToken(raw);
  if (id) {
    await db.delete(adminSessions).where(eq(adminSessions.id, id));
  }
  jar.delete(SESSION_COOKIE);
}

export async function getAdminSession() {
  try {
    const jar = await cookies();
    const id = readSessionToken(jar.get(SESSION_COOKIE)?.value);
    if (!id) return null;
    const rows = await db
      .select()
      .from(adminSessions)
      .where(and(eq(adminSessions.id, id), gt(adminSessions.expiresAt, new Date())))
      .limit(1);
    return rows[0] ?? null;
  } catch {
    return null;
  }
}

export async function requireAdmin() {
  const session = await getAdminSession();
  if (!session) {
    return {
      error: Response.json(
        { ok: false, error: "Administrator authentication required." },
        { status: 401 },
      ),
      session: null,
    };
  }
  return { error: null, session };
}

export const RP_NAME = "ZVPRODUCTS";

export async function webAuthnContext() {
  const h = await headers();
  const host = h.get("x-forwarded-host") || h.get("host") || "localhost:3000";
  const proto = (h.get("x-forwarded-proto") || "http").split(",")[0].trim();
  const rpID = host.split(":")[0];
  return { rpID, origin: `${proto}://${host}`, rpName: RP_NAME };
}



export async function storeChallenge(challenge: string, kind: string) {
  await db
    .delete(webAuthnChallenges)
    .where(eq(webAuthnChallenges.kind, kind));
  await db.insert(webAuthnChallenges).values({
    challenge,
    kind,
    expiresAt: new Date(Date.now() + 1000 * 60 * 10),
  });
}

export async function takeChallenge(challenge: string, kind: string) {
  const rows = await db
    .select()
    .from(webAuthnChallenges)
    .where(and(eq(webAuthnChallenges.challenge, challenge), eq(webAuthnChallenges.kind, kind)))
    .limit(1);
  const row = rows[0];
  if (!row) return null;
  if (row.expiresAt.getTime() < Date.now()) return null;
  await db.delete(webAuthnChallenges).where(eq(webAuthnChallenges.id, row.id));
  return row;
}

export async function listCredentials() {
  return db.select().from(webAuthnCredentials);
}

export function decodePublicKey(value: string): Uint8Array<ArrayBuffer> {
  const bytes = Buffer.from(value, "base64url");
  const buffer = new ArrayBuffer(bytes.length);
  new Uint8Array(buffer).set(bytes);
  return new Uint8Array(buffer);
}

export function encodePublicKey(key: Uint8Array): string {
  return Buffer.from(key).toString("base64url");
}

export async function getSetting(key: string, fallback = "") {
  const rows = await db.select().from(settings).where(eq(settings.key, key)).limit(1);
  return rows[0]?.value ?? fallback;
}

export async function setSetting(key: string, value: string) {
  await db
    .insert(settings)
    .values({ key, value })
    .onConflictDoUpdate({ target: settings.key, set: { value } });
}
