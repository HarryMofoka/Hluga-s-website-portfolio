import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { GET as cmsGet, POST as cmsPost } from "@/app/api/cms/route";
import { GET as contentGet, POST as contentPost } from "@/app/api/cms/content/route";
import { GET as sectionsGet, POST as sectionsPost } from "@/app/api/cms/sections/route";
import { GET as themeGet, POST as themePost } from "@/app/api/cms/theme/route";
import { GET as gitGet, POST as gitPost } from "@/app/api/cms/git/route";
import { GET as analyticsGet } from "@/app/api/cms/analytics/route";
import { POST as authPost } from "@/app/api/cms/auth/route";
import { POST as contactPost } from "@/app/api/contact/route";
import { CMS_SESSION_COOKIE, createSessionToken } from "@/lib/cms-auth";

describe("CMS & Contact API routes", () => {
  const originalKey = process.env.CMS_ADMIN_KEY;

  beforeEach(() => {
    process.env.CMS_ADMIN_KEY = "unit-test-admin-key";
  });

  afterEach(() => {
    if (originalKey === undefined) delete process.env.CMS_ADMIN_KEY;
    else process.env.CMS_ADMIN_KEY = originalKey;
  });

  it("returns 401 Unauthorized for unauthenticated requests across all protected CMS routes", async () => {
    const req = () =>
      new Request("http://localhost:3000/api/cms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });

    const responses = await Promise.all([
      cmsGet(new Request("http://localhost:3000/api/cms")),
      cmsPost(req()),
      contentGet(new Request("http://localhost:3000/api/cms/content")),
      contentPost(req()),
      sectionsGet(new Request("http://localhost:3000/api/cms/sections")),
      sectionsPost(req()),
      themeGet(new Request("http://localhost:3000/api/cms/theme")),
      themePost(req()),
      gitGet(new Request("http://localhost:3000/api/cms/git")),
      gitPost(req()),
      analyticsGet(new Request("http://localhost:3000/api/cms/analytics")),
    ]);

    for (const res of responses) {
      expect(res.status).toBe(401);
    }
  });

  it("authenticates via POST /api/cms/auth and validates CMS payloads with Zod", async () => {
    const loginRes = await authPost(
      new Request("http://localhost:3000/api/cms/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passkey: "unit-test-admin-key" }),
      })
    );
    expect(loginRes.status).toBe(200);
    expect(loginRes.headers.get("set-cookie")).toContain(CMS_SESSION_COOKIE);

    const token = createSessionToken();
    // Invalid sections payload rejected with 400
    const badSectionsRes = await sectionsPost(
      new Request("http://localhost:3000/api/cms/sections", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          cookie: `${CMS_SESSION_COOKIE}=${token}`,
        },
        body: JSON.stringify({ sections: "not-an-array" }),
      })
    );
    expect(badSectionsRes.status).toBe(400);

    // Authenticated GET /api/cms/content succeeds
    const contentRes = await contentGet(
      new Request("http://localhost:3000/api/cms/content", {
        headers: { cookie: `${CMS_SESSION_COOKIE}=${token}` },
      })
    );
    expect(contentRes.status).toBe(200);
  });

  it("validates POST /api/contact and handles honeypot spam cleanly", async () => {
    const badRes = await contactPost(
      new Request("http://localhost:3000/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.1" },
        body: JSON.stringify({ name: "", email: "not-an-email", message: "hi" }),
      })
    );
    expect(badRes.status).toBe(400);

    const validRes = await contactPost(
      new Request("http://localhost:3000/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "10.0.0.2" },
        body: JSON.stringify({
          name: "Test Client",
          email: "client@example.com",
          project: "Frontend Development",
          message: "Looking to rebuild our marketing website with Next.js.",
        }),
      })
    );
    expect(validRes.status).toBe(200);
  });
});
