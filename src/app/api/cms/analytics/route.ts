import { NextResponse } from "next/server";
import { requireCMSAuth } from "@/lib/cms-auth";
import { analyticsPostSchema } from "@/lib/cms-schemas";
import { getCMSConfig, recordPageView } from "@/lib/cms-db";

export async function GET(req: Request) {
  const unauthorized = requireCMSAuth(req);
  if (unauthorized) return unauthorized;

  try {
    const config = await getCMSConfig();
    return NextResponse.json({ analytics: config.analytics });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load analytics";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const raw = await req.json();
    const parsed = analyticsPostSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid analytics event payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    await recordPageView(parsed.data);
    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid request";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
