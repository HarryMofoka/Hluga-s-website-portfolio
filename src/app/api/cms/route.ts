import { NextResponse } from "next/server";
import { requireCMSAuth } from "@/lib/cms-auth";
import { getCMSConfig, saveCMSConfig } from "@/lib/cms-db";
import { z } from "zod";
import type { CMSConfig } from "../../../../CMS/types";

const cmsRootPostSchema = z.object({
  config: z.record(z.unknown()),
});

export async function GET(req: Request) {
  const unauthorized = requireCMSAuth(req);
  if (unauthorized) return unauthorized;

  try {
    const config = await getCMSConfig();
    return NextResponse.json({ config });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load CMS config";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const unauthorized = requireCMSAuth(req);
  if (unauthorized) return unauthorized;

  try {
    const raw = await req.json();
    const parsed = cmsRootPostSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid CMS configuration payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const current = await getCMSConfig();
    const nextConfig: CMSConfig = {
      ...current,
      ...(parsed.data.config as Partial<CMSConfig>),
    };
    const saved = await saveCMSConfig(nextConfig);
    if (!saved) {
      return NextResponse.json({ error: "Failed to persist CMS configuration" }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid request";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
