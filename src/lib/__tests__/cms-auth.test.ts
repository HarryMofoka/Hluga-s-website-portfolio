import { describe, it, expect, beforeEach, afterEach } from "vitest";
import {
  CMS_SESSION_COOKIE,
  createSessionToken,
  isRequestAuthenticated,
  verifyPasskey,
  verifySessionToken,
} from "@/lib/cms-auth";

describe("cms-auth", () => {
  const originalKey = process.env.CMS_ADMIN_KEY;
  const originalSecret = process.env.CMS_SESSION_SECRET;

  beforeEach(() => {
    process.env.CMS_ADMIN_KEY = "test-super-secret-passkey";
    process.env.CMS_SESSION_SECRET = "test-hmac-signing-secret-123456";
  });

  afterEach(() => {
    if (originalKey === undefined) delete process.env.CMS_ADMIN_KEY;
    else process.env.CMS_ADMIN_KEY = originalKey;
    if (originalSecret === undefined) delete process.env.CMS_SESSION_SECRET;
    else process.env.CMS_SESSION_SECRET = originalSecret;
  });

  it("verifies passkey in constant time and rejects invalid passkeys", () => {
    expect(verifyPasskey("test-super-secret-passkey")).toBe(true);
    expect(verifyPasskey("wrong-passkey")).toBe(false);
    expect(verifyPasskey("hluga2026admin")).toBe(false);
    expect(verifyPasskey("")).toBe(false);
  });

  it("signs and verifies HMAC session tokens and rejects tampered or expired tokens", () => {
    const now = Date.now();
    const token = createSessionToken(now);
    expect(token).toBeTruthy();
    expect(verifySessionToken(token, now + 1000)).toBe(true);

    // Tampered token fails
    expect(verifySessionToken(`${token}tampered`, now + 1000)).toBe(false);
    expect(verifySessionToken("authenticated_admin", now + 1000)).toBe(false);

    // Expired token (8 days later) fails
    expect(verifySessionToken(token, now + 8 * 24 * 60 * 60 * 1000)).toBe(false);
  });

  it("authenticates HTTP requests via HttpOnly cookie header", () => {
    const token = createSessionToken();
    const authedReq = new Request("http://localhost:3000/api/cms", {
      headers: { cookie: `${CMS_SESSION_COOKIE}=${token}` },
    });
    const unauthedReq = new Request("http://localhost:3000/api/cms");

    expect(isRequestAuthenticated(authedReq)).toBe(true);
    expect(isRequestAuthenticated(unauthedReq)).toBe(false);
  });
});
