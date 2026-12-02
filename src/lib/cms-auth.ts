import crypto from "crypto";
import { NextResponse } from "next/server";

export const CMS_SESSION_COOKIE = "hluga_cms_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

function getConfiguredAdminKey(): string | null {
  const key = process.env.CMS_ADMIN_KEY?.trim();
  if (key && key.length > 0) {
    return key;
  }
  // Fail closed in production; never use a hardcoded fallback in production
  if (process.env.NODE_ENV === "production") {
    return null;
  }
  // In local development/test, require CMS_ADMIN_KEY unless explicitly running dev
  return process.env.CMS_DEV_KEY?.trim() || null;
}

function getSigningSecret(): string | null {
  const explicitSecret = process.env.CMS_SESSION_SECRET?.trim();
  if (explicitSecret && explicitSecret.length >= 16) {
    return explicitSecret;
  }
  const adminKey = getConfiguredAdminKey();
  if (!adminKey) return null;
  return crypto.createHash("sha256").update(`hluga-cms-session:${adminKey}`).digest("hex");
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) {
    // Compare against dummy buffer of same length to avoid timing leak on length mismatch
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export function isAdminKeyConfigured(): boolean {
  return getConfiguredAdminKey() !== null;
}

export function verifyPasskey(candidate: string): boolean {
  const expected = getConfiguredAdminKey();
  if (!expected || !candidate) return false;
  return timingSafeStringEqual(candidate, expected);
}

export function createSessionToken(nowMs: number = Date.now()): string | null {
  const secret = getSigningSecret();
  if (!secret) return null;

  const iat = Math.floor(nowMs / 1000);
  const exp = iat + SESSION_TTL_SECONDS;
  const payload = Buffer.from(JSON.stringify({ role: "admin", iat, exp }), "utf8").toString(
    "base64url"
  );
  const signature = crypto.createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${signature}`;
}

export function verifySessionToken(token: string | undefined | null, nowMs: number = Date.now()): boolean {
  if (!token) return false;
  const secret = getSigningSecret();
  if (!secret) return false;

  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [payloadB64, providedSig] = parts;
  if (!payloadB64 || !providedSig) return false;

  const expectedSig = crypto.createHmac("sha256", secret).update(payloadB64).digest("base64url");
  if (!timingSafeStringEqual(providedSig, expectedSig)) {
    return false;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as {
      role?: string;
      exp?: number;
    };
    const nowSec = Math.floor(nowMs / 1000);
    return decoded.role === "admin" && typeof decoded.exp === "number" && decoded.exp > nowSec;
  } catch {
    return false;
  }
}

export function extractCookieValue(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  const cookies = cookieHeader.split(";");
  for (const part of cookies) {
    const [rawKey, ...rest] = part.trim().split("=");
    if (rawKey === name) {
      return decodeURIComponent(rest.join("="));
    }
  }
  return null;
}

export function isRequestAuthenticated(req: Request): boolean {
  const token = extractCookieValue(req.headers.get("cookie"), CMS_SESSION_COOKIE);
  return verifySessionToken(token);
}

export function requireCMSAuth(req: Request): NextResponse | null {
  if (!isRequestAuthenticated(req)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}
