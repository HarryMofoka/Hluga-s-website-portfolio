import { NextResponse } from "next/server";
import { requireCMSAuth } from "@/lib/cms-auth";
import { contentPostSchema } from "@/lib/cms-schemas";
import {
  getCMSConfig,
  updateProfileData,
  saveProjectsData,
  saveServicesData,
  saveExperiencesData,
  saveSocialsData,
  saveStatsData,
  saveCMSConfig,
} from "@/lib/cms-db";
import type { CMSConfig, ProfileData } from "../../../../../CMS/types";

export async function GET(req: Request) {
  const unauthorized = requireCMSAuth(req);
  if (unauthorized) return unauthorized;

  try {
    const config = await getCMSConfig();
    return NextResponse.json({
      profile: config.profile,
      projects: config.projects,
      services: config.services,
      experiences: config.experiences,
      socials: config.socials,
      stats: config.stats,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to load CMS content";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const unauthorized = requireCMSAuth(req);
  if (unauthorized) return unauthorized;

  try {
    const raw = await req.json();
    const parsed = contentPostSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid content payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const payload = parsed.data;
    if ("config" in payload) {
      const current = await getCMSConfig();
      const nextConfig: CMSConfig = {
        ...current,
        ...(payload.config as Partial<CMSConfig>),
      };
      await saveCMSConfig(nextConfig);
      return NextResponse.json({ success: true });
    }

    if (payload.type === "profile") {
      const updated = await updateProfileData(payload.data as Partial<ProfileData>);
      return NextResponse.json({ success: true, profile: updated.profile });
    }
    if (payload.type === "projects") {
      const updated = await saveProjectsData(payload.data);
      return NextResponse.json({ success: true, projects: updated.projects });
    }
    if (payload.type === "services") {
      const updated = await saveServicesData(payload.data);
      return NextResponse.json({ success: true, services: updated.services });
    }
    if (payload.type === "experiences") {
      const updated = await saveExperiencesData(payload.data);
      return NextResponse.json({ success: true, experiences: updated.experiences });
    }
    if (payload.type === "socials") {
      const updated = await saveSocialsData(payload.data);
      return NextResponse.json({ success: true, socials: updated.socials });
    }
    if (payload.type === "stats") {
      const updated = await saveStatsData(payload.data);
      return NextResponse.json({ success: true, stats: updated.stats });
    }

    return NextResponse.json({ error: "Invalid payload type" }, { status: 400 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid request";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
