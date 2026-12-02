import { NextResponse } from "next/server";
import {
  CMS_SESSION_COOKIE,
  createSessionToken,
  isAdminKeyConfigured,
  isRequestAuthenticated,
  verifyPasskey,
} from "@/lib/cms-auth";
import { authLoginSchema } from "@/lib/cms-schemas";

export async function POST(req: Request) {
  try {
    if (!isAdminKeyConfigured()) {
      return NextResponse.json(
        { error: "CMS authentication is not configured on this server (set CMS_ADMIN_KEY)." },
        { status: 503 }
      );
    }

    const raw = await req.json();
    const parsed = authLoginSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid passkey payload" }, { status: 400 });
    }

    if (!verifyPasskey(parsed.data.passkey)) {
      return NextResponse.json({ error: "Invalid admin passkey" }, { status: 401 });
    }

    const token = createSessionToken();
    if (!token) {
      return NextResponse.json({ error: "Failed to sign session token" }, { status: 500 });
    }

    const response = NextResponse.json({ success: true, message: "Authenticated successfully" });
    response.cookies.set(CMS_SESSION_COOKIE, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7,
      path: "/",
    });

    return response;
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }
}

export async function GET(req: Request) {
  return NextResponse.json({
    authenticated: isRequestAuthenticated(req),
    configured: isAdminKeyConfigured(),
  });
}

export async function DELETE() {
  const response = NextResponse.json({ success: true, message: "Logged out" });
  response.cookies.set(CMS_SESSION_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 0,
    path: "/",
  });
  return response;
}
