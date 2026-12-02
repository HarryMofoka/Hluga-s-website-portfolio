import { NextResponse } from "next/server";
import { z } from "zod";

const contactPayloadSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120, "Name is too long"),
  email: z.string().trim().email("Please provide a valid email address"),
  project: z.string().trim().max(160).optional().default("General Enquiry"),
  message: z
    .string()
    .trim()
    .min(10, "Please share at least 10 characters about your project")
    .max(3000, "Message is too long"),
  // Honeypot field — legitimate users leave this empty
  website: z.string().max(200).optional().default(""),
});

// Simple sliding-window IP rate limiter (5 requests per 10 minutes)
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS = 5;
const rateLimitMap = new Map<string, number[]>();

function isRateLimited(ip: string, now: number = Date.now()): boolean {
  const recent = (rateLimitMap.get(ip) || []).filter((ts) => now - ts < WINDOW_MS);
  if (recent.length >= MAX_REQUESTS) {
    rateLimitMap.set(ip, recent);
    return true;
  }
  recent.push(now);
  rateLimitMap.set(ip, recent);
  return false;
}

export async function POST(req: Request) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip") ||
      "anonymous";

    if (isRateLimited(ip)) {
      return NextResponse.json(
        { error: "Too many enquiries submitted recently. Please try again in a few minutes." },
        { status: 429 }
      );
    }

    const raw = await req.json();
    const parsed = contactPayloadSchema.safeParse(raw);
    if (!parsed.success) {
      const firstError = parsed.error.issues[0]?.message || "Invalid contact form submission";
      return NextResponse.json(
        { error: firstError, details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    // Silently discard honeypot spam without tipping off bots
    if (parsed.data.website.trim().length > 0) {
      return NextResponse.json({ success: true, message: "Enquiry received." });
    }

    const { name, email, project, message } = parsed.data;
    const resendApiKey = process.env.RESEND_API_KEY?.trim();
    const toEmail = process.env.CONTACT_TO_EMAIL?.trim() || "hello@nexlinksolutionsza.co.za";
    const fromEmail = process.env.CONTACT_FROM_EMAIL?.trim() || "HLUGA Portfolio <onboarding@resend.dev>";

    if (resendApiKey) {
      const emailRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: fromEmail,
          to: [toEmail],
          reply_to: email,
          subject: `New portfolio enquiry from ${name} (${project || "Project"})`,
          text: `Name: ${name}\nEmail: ${email}\nProject Type: ${project}\n\n${message}`,
        }),
      });

      if (!emailRes.ok) {
        const errBody = await emailRes.text();
        console.error("Resend email delivery failed:", emailRes.status, errBody);
        return NextResponse.json(
          { error: "Email delivery service is temporarily unavailable. Please email directly." },
          { status: 502 }
        );
      }
    } else {
      console.info("[Contact API] Enquiry received (configure RESEND_API_KEY for live email delivery):", {
        name,
        email,
        project,
      });
    }

    return NextResponse.json({
      success: true,
      deliveredVia: resendApiKey ? "resend" : "server-log",
      message: "Thanks for reaching out! Your brief has been received.",
    });
  } catch {
    return NextResponse.json({ error: "Invalid request payload" }, { status: 400 });
  }
}
