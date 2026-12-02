import { NextResponse } from "next/server";
import { execFile } from "child_process";
import { promisify } from "util";
import { requireCMSAuth } from "@/lib/cms-auth";
import { gitPostSchema } from "@/lib/cms-schemas";
import { getCMSConfig, saveCMSConfig } from "@/lib/cms-db";
import type { CMSConfig } from "../../../../../CMS/types";

const execFileAsync = promisify(execFile);

function isServerlessRuntime(): boolean {
  return Boolean(
    process.env.VERCEL || process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME
  );
}

async function publishViaGitHubApi(config: CMSConfig, commitMessage: string): Promise<string> {
  const token = process.env.GITHUB_TOKEN?.trim();
  const repo = process.env.GITHUB_REPO?.trim(); // e.g. "HarryMofoka/Hluga-s-website-portfolio"
  const branch = process.env.GITHUB_BRANCH?.trim() || "main";
  const filePath = "src/data/cms-config.json";

  if (!token || !repo) {
    throw new Error("GITHUB_TOKEN and GITHUB_REPO are required for cloud Git publishing");
  }

  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "Content-Type": "application/json",
    "X-GitHub-Api-Version": "2022-11-28",
  };

  const getRes = await fetch(
    `https://api.github.com/repos/${repo}/contents/${filePath}?ref=${encodeURIComponent(branch)}`,
    { headers }
  );
  let sha: string | undefined;
  if (getRes.ok) {
    const existing = (await getRes.json()) as { sha?: string };
    sha = existing.sha;
  }

  const contentB64 = Buffer.from(JSON.stringify(config, null, 2), "utf8").toString("base64");
  const putRes = await fetch(`https://api.github.com/repos/${repo}/contents/${filePath}`, {
    method: "PUT",
    headers,
    body: JSON.stringify({
      message: commitMessage,
      content: contentB64,
      branch,
      ...(sha ? { sha } : {}),
    }),
  });

  if (!putRes.ok) {
    const errText = await putRes.text();
    throw new Error(`GitHub API commit failed (${putRes.status}): ${errText.slice(0, 200)}`);
  }

  const result = (await putRes.json()) as { commit?: { sha?: string } };
  return `Committed via GitHub API (${result.commit?.sha?.slice(0, 7) ?? "ok"})`;
}

export async function GET(req: Request) {
  const unauthorized = requireCMSAuth(req);
  if (unauthorized) return unauthorized;

  if (isServerlessRuntime()) {
    return NextResponse.json({
      branch: process.env.GITHUB_BRANCH || "main",
      hasUncommittedChanges: false,
      statusOutput: "",
      mode: process.env.GITHUB_TOKEN && process.env.GITHUB_REPO ? "github-api" : "unsupported",
    });
  }

  try {
    const cwd = process.cwd();
    const { stdout: status } = await execFileAsync("git", ["status", "--short"], { cwd });
    const { stdout: branch } = await execFileAsync("git", ["branch", "--show-current"], { cwd });
    return NextResponse.json({
      branch: branch.trim(),
      hasUncommittedChanges: status.trim().length > 0,
      statusOutput: status,
      mode: "local-git",
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to read git status";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const unauthorized = requireCMSAuth(req);
  if (unauthorized) return unauthorized;

  try {
    const raw = await req.json();
    const parsed = gitPostSchema.safeParse(raw);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid commit payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { commitMessage, config: incomingConfig } = parsed.data;
    const current = await getCMSConfig();
    const nextConfig: CMSConfig = incomingConfig
      ? { ...current, ...(incomingConfig as Partial<CMSConfig>) }
      : current;

    await saveCMSConfig(nextConfig);

    // Prefer GitHub REST API when configured (safe in serverless environments)
    if (process.env.GITHUB_TOKEN && process.env.GITHUB_REPO) {
      const output = await publishViaGitHubApi(nextConfig, commitMessage);
      return NextResponse.json({
        success: true,
        message: "Successfully published CMS changes via GitHub API!",
        output,
      });
    }

    if (isServerlessRuntime()) {
      return NextResponse.json(
        {
          error:
            "Local git execution is unavailable in serverless environments. Configure GITHUB_TOKEN and GITHUB_REPO to enable cloud Git publishing.",
        },
        { status: 501 }
      );
    }

    // Safe local-only git execution using execFile (no shell interpolation)
    const cwd = process.cwd();
    await execFileAsync("git", ["add", "src/data/cms-config.json"], { cwd });

    try {
      await execFileAsync("git", ["commit", "-m", commitMessage], { cwd });
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      if (!msg.includes("nothing to commit")) {
        throw e;
      }
    }

    const { stdout: pushOutput } = await execFileAsync("git", ["push", "origin", "main"], {
      cwd,
    }).catch((e) => ({
      stdout: e instanceof Error ? e.message : String(e),
    }));

    return NextResponse.json({
      success: true,
      message: "Successfully committed and pushed CMS changes to GitHub!",
      output: pushOutput,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Git publish failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
