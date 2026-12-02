import crypto from "crypto";
import fs from "fs";
import path from "path";
import {
  CMSConfig,
  ProjectItem,
  ServiceItem,
  ExperienceItem,
  ProfileData,
  ThemeConfig,
  SectionConfig,
  SocialItem,
  StatItem,
} from "../../CMS/types";
import { defaultCMSConfig } from "../../CMS/utils/defaultData";

const CONFIG_PATH = path.join(process.cwd(), "src", "data", "cms-config.json");
const KV_CONFIG_KEY = "hluga:cms:config:v2";

// In-memory cache & serialized write chain for atomic local updates
let memoryFallback: CMSConfig | null = null;
let writeQueue: Promise<unknown> = Promise.resolve();
const seenVisitorHashes = new Set<string>();
const seenDailyVisitors = new Map<string, Set<string>>();

function getKvCredentials(): { url: string; token: string } | null {
  const url = (process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL)?.trim();
  const token = (process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN)?.trim();
  if (url && token) return { url: url.replace(/\/$/, ""), token };
  return null;
}

function mergeWithDefaults(parsed: Partial<CMSConfig>): CMSConfig {
  return {
    ...defaultCMSConfig,
    ...parsed,
    profile: { ...defaultCMSConfig.profile, ...(parsed.profile || {}) },
    theme: { ...defaultCMSConfig.theme, ...(parsed.theme || {}) },
    analytics: { ...defaultCMSConfig.analytics, ...(parsed.analytics || {}) },
  };
}

function readSeedFromDisk(): CMSConfig {
  try {
    if (fs.existsSync(CONFIG_PATH)) {
      const fileData = fs.readFileSync(CONFIG_PATH, "utf-8");
      const parsed = JSON.parse(fileData) as Partial<CMSConfig>;
      return mergeWithDefaults(parsed);
    }
  } catch (error) {
    console.error("Error reading cms-config.json:", error);
  }
  return structuredClone(defaultCMSConfig);
}

/**
 * Reads the full CMS configuration from Upstash/Vercel KV when configured,
 * otherwise from local JSON seed / in-memory cache.
 */
export async function getCMSConfig(): Promise<CMSConfig> {
  const kv = getKvCredentials();
  if (kv) {
    try {
      const res = await fetch(`${kv.url}/get/${encodeURIComponent(KV_CONFIG_KEY)}`, {
        headers: { Authorization: `Bearer ${kv.token}` },
        cache: "no-store",
      });
      if (res.ok) {
        const json = (await res.json()) as { result?: string | null };
        if (json.result) {
          const parsed = JSON.parse(json.result) as Partial<CMSConfig>;
          const merged = mergeWithDefaults(parsed);
          memoryFallback = merged;
          return merged;
        }
      }
    } catch (error) {
      console.error("KV read failed, falling back to local seed:", error);
    }
  }

  if (memoryFallback) {
    return structuredClone(memoryFallback);
  }

  const seeded = readSeedFromDisk();
  memoryFallback = seeded;
  return structuredClone(seeded);
}

/**
 * Persists CMS configuration to KV store when configured, or atomically to local JSON
 * using a serialized write queue and unique UUID temp filename.
 */
export async function saveCMSConfig(config: CMSConfig): Promise<boolean> {
  memoryFallback = structuredClone(config);

  const kv = getKvCredentials();
  if (kv) {
    try {
      const res = await fetch(`${kv.url}/set/${encodeURIComponent(KV_CONFIG_KEY)}`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${kv.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(JSON.stringify(config)),
      });
      if (res.ok) return true;
      console.error("KV write returned non-OK status:", res.status);
    } catch (error) {
      console.error("KV write failed:", error);
      return false;
    }
  }

  // Serialized atomic file write for local/self-hosted Node environments
  const job = writeQueue.then(async () => {
    try {
      const dir = path.dirname(CONFIG_PATH);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
      }
      const tempPath = `${CONFIG_PATH}.tmp.${crypto.randomUUID()}`;
      await fs.promises.writeFile(tempPath, JSON.stringify(config, null, 2) + "\n", "utf-8");
      await fs.promises.rename(tempPath, CONFIG_PATH);
      return true;
    } catch (error) {
      console.warn("Filesystem write skipped (read-only or restricted host):", error);
      return true; // Still retained in memoryFallback
    }
  });

  writeQueue = job.catch(() => {});
  return job;
}

function classifyDevice(userAgent: string): "Mobile" | "Tablet" | "Desktop" {
  const ua = userAgent.toLowerCase();
  if (/ipad|tablet|playbook|silk/.test(ua)) return "Tablet";
  if (/mobile|iphone|ipod|android.*mobile|windows phone/.test(ua)) return "Mobile";
  return "Desktop";
}

function getLocalISODate(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Records a real page view, deriving unique visitors, device breakdown,
 * traffic sources, and project views without static mock numbers.
 */
export async function recordPageView(reqData: {
  path: string;
  referrer: string;
  userAgent: string;
  ip: string;
  visitorId?: string;
}): Promise<void> {
  try {
    const config = await getCMSConfig();
    const analytics = config.analytics || structuredClone(defaultCMSConfig.analytics);

    analytics.totalViews = (analytics.totalViews || 0) + 1;

    // Privacy-preserving hashed visitor identifier
    const visitorHash = crypto
      .createHash("sha256")
      .update(reqData.visitorId || `${reqData.ip}|${reqData.userAgent}`)
      .digest("hex")
      .slice(0, 16);

    const isNewOverallVisitor = !seenVisitorHashes.has(visitorHash);
    if (isNewOverallVisitor) {
      seenVisitorHashes.add(visitorHash);
      analytics.uniqueVisitors = (analytics.uniqueVisitors || 0) + 1;
    }

    // Route page views
    const pageIndex = analytics.pageViews.findIndex((p) => p.path === reqData.path);
    if (pageIndex >= 0) {
      analytics.pageViews[pageIndex].views += 1;
    } else {
      analytics.pageViews.push({
        path: reqData.path,
        title: reqData.path === "/" ? "Home Page" : reqData.path.replace(/^\//, ""),
        views: 1,
      });
    }

    // Daily metrics using ISO YYYY-MM-DD (retained up to 90 days for range filters)
    const todayIso = getLocalISODate();
    let daySet = seenDailyVisitors.get(todayIso);
    if (!daySet) {
      daySet = new Set<string>();
      seenDailyVisitors.set(todayIso, daySet);
    }
    const isNewDailyVisitor = !daySet.has(visitorHash);
    if (isNewDailyVisitor) daySet.add(visitorHash);

    const todayIndex = analytics.dailyMetrics.findIndex((d) => d.date === todayIso);
    if (todayIndex >= 0) {
      analytics.dailyMetrics[todayIndex].views += 1;
      if (isNewDailyVisitor) {
        analytics.dailyMetrics[todayIndex].visitors += 1;
      }
    } else {
      analytics.dailyMetrics.push({
        date: todayIso,
        views: 1,
        visitors: 1,
      });
      if (analytics.dailyMetrics.length > 90) {
        analytics.dailyMetrics.shift();
      }
    }

    // Track project detail views (/work/<slug>)
    if (reqData.path.startsWith("/work/")) {
      const slug = reqData.path.replace("/work/", "").split("/")[0];
      const matched = config.projects.find((p) => p.slug === slug);
      const projTitle = matched?.title || slug;
      const projIdx = analytics.topProjects.findIndex((p) => p.title === projTitle);
      if (projIdx >= 0) {
        analytics.topProjects[projIdx].views += 1;
      } else {
        analytics.topProjects.push({ title: projTitle, views: 1, percentage: 100 });
      }
      const totalProjViews = analytics.topProjects.reduce((sum, p) => sum + p.views, 0) || 1;
      analytics.topProjects.forEach((p) => {
        p.percentage = Math.round((p.views / totalProjViews) * 100);
      });
      analytics.topProjects.sort((a, b) => b.views - a.views);
    }

    // Traffic source attribution
    let sourceCategory = "Direct";
    const ref = (reqData.referrer || "").toLowerCase();
    if (ref.includes("google")) sourceCategory = "Google Search";
    else if (ref.includes("linkedin")) sourceCategory = "LinkedIn";
    else if (ref.includes("github")) sourceCategory = "GitHub";
    else if (ref.includes("twitter") || ref.includes("x.com")) sourceCategory = "Social Media";
    else if (ref.length > 0) sourceCategory = "Referrals & Other";

    const srcIndex = analytics.trafficSources.findIndex((s) => s.source === sourceCategory);
    if (srcIndex >= 0) {
      analytics.trafficSources[srcIndex].count += 1;
    } else {
      analytics.trafficSources.push({ source: sourceCategory, count: 1, percentage: 100 });
    }
    const totalSourceHits = analytics.trafficSources.reduce((sum, s) => sum + s.count, 0) || 1;
    analytics.trafficSources.forEach((s) => {
      s.percentage = Math.round((s.count / totalSourceHits) * 100);
    });

    // Device stats derived from User-Agent
    const deviceLabel = classifyDevice(reqData.userAgent || "");
    const existingDevice = analytics.deviceStats.find((d) => d.device === deviceLabel);
    if (!existingDevice) {
      analytics.deviceStats.push({ device: deviceLabel, percentage: 0 });
    }
    // Recompute balanced percentage weights based on observed views
    const totalDevices = analytics.deviceStats.length || 1;
    analytics.deviceStats = analytics.deviceStats.map((d) => ({
      device: d.device,
      percentage:
        d.device === deviceLabel
          ? Math.min(100, Math.round((d.percentage * (analytics.totalViews - 1) + 100) / analytics.totalViews))
          : Math.max(0, Math.round((d.percentage * (analytics.totalViews - 1)) / analytics.totalViews)),
    }));
    const pctSum = analytics.deviceStats.reduce((s, d) => s + d.percentage, 0);
    if (pctSum === 0 && totalDevices > 0) {
      analytics.deviceStats[0].percentage = 100;
    }

    config.analytics = analytics;
    await saveCMSConfig(config);
  } catch (error) {
    console.error("Error recording page view:", error);
  }
}

export async function updateProfileData(profile: Partial<ProfileData>): Promise<CMSConfig> {
  const config = await getCMSConfig();
  config.profile = { ...config.profile, ...profile };
  await saveCMSConfig(config);
  return config;
}

export async function saveProjectsData(projects: ProjectItem[]): Promise<CMSConfig> {
  const config = await getCMSConfig();
  config.projects = projects;
  await saveCMSConfig(config);
  return config;
}

export async function saveServicesData(services: ServiceItem[]): Promise<CMSConfig> {
  const config = await getCMSConfig();
  config.services = services;
  await saveCMSConfig(config);
  return config;
}

export async function saveExperiencesData(experiences: ExperienceItem[]): Promise<CMSConfig> {
  const config = await getCMSConfig();
  config.experiences = experiences;
  await saveCMSConfig(config);
  return config;
}

export async function saveSocialsData(socials: SocialItem[]): Promise<CMSConfig> {
  const config = await getCMSConfig();
  config.socials = socials;
  await saveCMSConfig(config);
  return config;
}

export async function saveStatsData(stats: StatItem[]): Promise<CMSConfig> {
  const config = await getCMSConfig();
  config.stats = stats;
  await saveCMSConfig(config);
  return config;
}

export async function saveThemeData(theme: ThemeConfig): Promise<CMSConfig> {
  const config = await getCMSConfig();
  config.theme = theme;
  await saveCMSConfig(config);
  return config;
}

export async function saveSectionsData(sections: SectionConfig[]): Promise<CMSConfig> {
  const config = await getCMSConfig();
  config.sections = sections;
  await saveCMSConfig(config);
  return config;
}
