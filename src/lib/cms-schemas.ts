import { z } from "zod";

export const authLoginSchema = z.object({
  passkey: z.string().min(1, "Passkey is required").max(256),
});

export const themeSchema = z.object({
  page: z.string().min(3).max(40),
  ink: z.string().min(3).max(40),
  inkDeep: z.string().min(3).max(40),
  cream: z.string().min(3).max(40),
  muted: z.string().min(3).max(40),
  accent: z.string().min(3).max(40),
  preset: z.string().min(1).max(60),
});

export const sectionSchema = z.object({
  id: z.string().min(1).max(60),
  name: z.string().min(1).max(120),
  enabled: z.boolean(),
  title: z.string().min(1).max(200),
  subtitle: z.string().max(300).optional(),
  order: z.number().int().min(0),
});

export const profileSchema = z.object({
  name: z.string().min(1).max(120),
  brand: z.string().min(1).max(60),
  role: z.string().min(1).max(120),
  location: z.string().max(120),
  email: z.string().email(),
  company: z.string().max(120),
  headline: z.string().max(240),
  bio: z.string().max(2000),
});

export const projectMetricSchema = z.object({
  num: z.string().min(1).max(40),
  label: z.string().min(1).max(120),
});

export const projectSchema = z.object({
  slug: z.string().min(1).max(120),
  title: z.string().min(1).max(160),
  role: z.string().min(1).max(120),
  image: z.string().min(1).max(500),
  year: z.string().min(1).max(20),
  client: z.string().max(120),
  duration: z.string().max(60),
  stack: z.array(z.string().max(80)),
  summary: z.string().max(1500),
  problem: z.string().max(3000),
  approach: z.string().max(3000),
  outcome: z.string().max(2000),
  highlights: z.array(z.string().max(300)),
  metrics: z.array(projectMetricSchema),
  featured: z.boolean(),
});

export const serviceSchema = z.object({
  slug: z.string().min(1).max(120),
  name: z.string().min(1).max(120),
  desc: z.string().max(500),
  intro: z.string().max(1500),
  includes: z.array(z.string().max(200)),
  tools: z.array(z.string().max(100)),
});

export const experienceSchema = z.object({
  year: z.string().min(1).max(40),
  role: z.string().min(1).max(120),
  company: z.string().min(1).max(120),
  summary: z.string().max(1500),
  points: z.array(z.string().max(300)),
});

export const socialSchema = z.object({
  label: z.string().min(1).max(60),
  href: z.string().min(1).max(500),
});

export const statSchema = z.object({
  num: z.string().min(1).max(40),
  label: z.string().min(1).max(120),
});

export const contentPostSchema = z.union([
  z.object({ type: z.literal("profile"), data: profileSchema.partial() }),
  z.object({ type: z.literal("projects"), data: z.array(projectSchema) }),
  z.object({ type: z.literal("services"), data: z.array(serviceSchema) }),
  z.object({ type: z.literal("experiences"), data: z.array(experienceSchema) }),
  z.object({ type: z.literal("socials"), data: z.array(socialSchema) }),
  z.object({ type: z.literal("stats"), data: z.array(statSchema) }),
  z.object({ config: z.record(z.unknown()) }),
]);

export const sectionsPostSchema = z.object({
  sections: z.array(sectionSchema),
});

export const themePostSchema = z.object({
  theme: themeSchema,
});

export const gitPostSchema = z.object({
  commitMessage: z
    .string()
    .trim()
    .min(1, "Commit message is required")
    .max(120, "Commit message must be 120 characters or fewer")
    .refine((v) => !/[\r\n\0]/.test(v), "Commit message must be a single line"),
  config: z.record(z.unknown()).optional(),
});

export const analyticsPostSchema = z.object({
  path: z.string().min(1).max(300).startsWith("/"),
  referrer: z.string().max(500).optional().default(""),
  userAgent: z.string().max(500).optional().default(""),
  ip: z.string().max(100).optional().default("anonymous"),
  visitorId: z.string().max(120).optional(),
});
