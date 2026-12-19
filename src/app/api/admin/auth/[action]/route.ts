import { eq } from "drizzle-orm";
import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
  type AuthenticationResponseJSON,
  type RegistrationResponseJSON,
} from "@simplewebauthn/server";
import { db } from "@/db";
import { webAuthnCredentials } from "@/db/schema";
import {
  createSession,
  decodePublicKey,
  destroySession,
  encodePublicKey,
  getAdminSession,
  listCredentials,
  storeChallenge,
  takeChallenge,
  webAuthnContext,
} from "@/lib/auth";
import { rateLimit, requestKey } from "@/lib/ratelimit";

export const dynamic = "force-dynamic";

const USER_ID = new TextEncoder().encode("zvproducts-administrator");

export async function GET(_req: Request, ctx: { params: Promise<{ action: string }> }) {
  const { action } = await ctx.params;
  if (action !== "session") {
    return Response.json({ ok: false, error: "Unknown action." }, { status: 404 });
  }
  const session = await getAdminSession();
  const credentials = await listCredentials();
  return Response.json({
    ok: true,
    authenticated: Boolean(session),
    passkeyRegistered: credentials.length > 0,
  });
}

export async function POST(req: Request, ctx: { params: Promise<{ action: string }> }) {
  const { action } = await ctx.params;
  const limit = rateLimit(requestKey(req, `auth:${action}`), 30, 5 * 60 * 1000);
  if (!limit.ok) {
    return Response.json(
      { ok: false, error: "Too many attempts. Please wait a moment." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  const body = await req.json().catch(() => ({}));
  const { rpID, origin, rpName } = await webAuthnContext();

  switch (action) {
    case "register-options": {
      const credentials = await listCredentials();
      const session = await getAdminSession();
      if (credentials.length > 0 && !session) {
        return Response.json(
          { ok: false, error: "Administrator sign-in is required to register another passkey." },
          { status: 403 },
        );
      }
      const options = await generateRegistrationOptions({
        rpName,
        rpID,
        userName: "owner@zvproducts",
        userID: USER_ID,
        userDisplayName: "ZVPRODUCTS Administrator",
        attestationType: "none",
        excludeCredentials: credentials.map((c) => ({ id: c.credentialId })),
        authenticatorSelection: {
          residentKey: "preferred",
          userVerification: "preferred",
        },
      });
      await storeChallenge(options.challenge, "registration");
      return Response.json({ ok: true, options });
    }

    case "register": {
      const response = body?.response as RegistrationResponseJSON | undefined;
      if (!response) {
        return Response.json({ ok: false, error: "Missing passkey response." }, { status: 400 });
      }
      const challengeRow = await takeChallenge(response.id ? String(body?.challenge ?? "") : "", "registration");
      const expectedChallenge = challengeRow?.challenge ?? String(body?.challenge ?? "");
      if (!expectedChallenge) {
        return Response.json({ ok: false, error: "Registration challenge expired. Please try again." }, { status: 400 });
      }

      let verification;
      try {
        verification = await verifyRegistrationResponse({
          response,
          expectedChallenge,
          expectedOrigin: origin,
          expectedRPID: rpID,
          requireUserVerification: false,
        });
      } catch (err) {
        return Response.json(
          { ok: false, error: `Passkey registration failed: ${err instanceof Error ? err.message : "unknown error"}` },
          { status: 400 },
        );
      }

      if (!verification.verified || !verification.registrationInfo) {
        return Response.json({ ok: false, error: "Passkey could not be verified." }, { status: 400 });
      }

      const info = verification.registrationInfo as unknown as {
        credential?: { id: string; publicKey: Uint8Array; counter: number; transports?: string[] };
        credentialID?: string;
        credentialPublicKey?: Uint8Array;
        counter?: number;
      };
      const credential = info.credential ?? {
        id: String(info.credentialID ?? ""),
        publicKey: info.credentialPublicKey ?? new Uint8Array(),
        counter: info.counter ?? 0,
      };

      await db
        .insert(webAuthnCredentials)
        .values({
          credentialId: credential.id,
          publicKey: encodePublicKey(credential.publicKey),
          counter: credential.counter ?? 0,
          transports: (credential.transports ?? []).join(","),
          label: "Administrator passkey",
        })
        .onConflictDoNothing();

      await createSession();
      return Response.json({ ok: true });
    }

    case "login-options": {
      const credentials = await listCredentials();
      if (credentials.length === 0) {
        return Response.json(
          { ok: false, error: "No passkey is registered yet. Register the administrator passkey first." },
          { status: 400 },
        );
      }
      const options = await generateAuthenticationOptions({
        rpID,
        userVerification: "preferred",
        allowCredentials: credentials.map((c) => ({
          id: c.credentialId,
          transports: (c.transports ? c.transports.split(",") : []) as AuthenticatorTransport[],
        })),
      });
      await storeChallenge(options.challenge, "login");
      return Response.json({ ok: true, options });
    }

    case "login": {
      const response = body?.response as AuthenticationResponseJSON | undefined;
      const challenge = String(body?.challenge ?? "");
      if (!response || !challenge) {
        return Response.json({ ok: false, error: "Missing passkey response." }, { status: 400 });
      }
      const challengeRow = await takeChallenge(challenge, "login");
      if (!challengeRow) {
        return Response.json({ ok: false, error: "Sign-in challenge expired. Please try again." }, { status: 400 });
      }

      const rows = await db
        .select()
        .from(webAuthnCredentials)
        .where(eq(webAuthnCredentials.credentialId, response.id))
        .limit(1);
      const record = rows[0];
      if (!record) {
        return Response.json({ ok: false, error: "Unknown passkey credential." }, { status: 400 });
      }

      let verification;
      try {
        verification = await verifyAuthenticationResponse({
          response,
          expectedChallenge: challengeRow.challenge,
          expectedOrigin: origin,
          expectedRPID: rpID,
          requireUserVerification: false,
          credential: {
            id: record.credentialId,
            publicKey: decodePublicKey(record.publicKey),
            counter: record.counter,
            transports: (record.transports ? record.transports.split(",") : []) as AuthenticatorTransport[],
          },
        });
      } catch (err) {
        return Response.json(
          { ok: false, error: `Passkey verification failed: ${err instanceof Error ? err.message : "unknown error"}` },
          { status: 400 },
        );
      }

      if (!verification.verified) {
        return Response.json({ ok: false, error: "Passkey could not be verified." }, { status: 401 });
      }

      await db
        .update(webAuthnCredentials)
        .set({
          counter: verification.authenticationInfo?.newCounter ?? record.counter,
          lastUsedAt: new Date(),
        })
        .where(eq(webAuthnCredentials.id, record.id));

      await createSession();
      return Response.json({ ok: true });
    }

    case "logout": {
      await destroySession();
      return Response.json({ ok: true });
    }

    default:
      return Response.json({ ok: false, error: "Unknown action." }, { status: 404 });
  }
}
