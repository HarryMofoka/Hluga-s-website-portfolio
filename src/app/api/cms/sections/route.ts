import { NextResponse } from "next/server";
import { requireCMSAuth } from "@/lib/cms-auth";
import { sectionsPostSchema } from "@/lib/cms-schemas";
import { getCMSConfig, saveSectionsData } from "@/lib/cms-db";

export async function GET(req: Request) {
  const unauthorized = requireCMSAuth(req);
  if (unauthorized) return unauthorized;

  try {
    const config = await getCMSConfig();
    return NextResponse.json({ sections: config.sections });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load sections";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const unauthorized = requireCMSAuth(req);
  if (unauthorized) return unauthorized;

  try {
    const raw = await req.json();
    const parsed = sectionsPostSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid sections payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const updated = await saveSectionsData(parsed.data.sections);
    return NextResponse.json({ success: true, sections: updated.sections });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid request";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
