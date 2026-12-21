// Print the production build on a private, OS-assigned port for each run.
import { once } from "node:events";
import { readFileSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { chromium } from "@playwright/test";
import next from "next";
import { PRINT_MODE_ATTRIBUTE } from "../src/lib/print-mode.ts";

const goals = process.argv.includes("--goals");
const app = next({ dev: false });
await app.prepare();
const server = createServer(app.getRequestHandler());
let browser;
try {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const base = `http://127.0.0.1:${server.address().port}`;

  const bundled =
    process.env.VERCEL && process.platform === "linux"
      ? (await import("@sparticuz/chromium")).default
      : null;
  browser = await chromium.launch(
    bundled
      ? { args: bundled.args, executablePath: await bundled.executablePath() }
      : {},
  );
  const context = await browser.newContext({
    viewport: { width: 900, height: 1200 },
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  // On Vercel builds GitHubStats fetches /api/github, a Go function this
  // Next server does not serve; its unread 404 body keeps networkidle away.
  await page.route("**/api/github", (route) => route.abort());

  await page.goto(base, { waitUntil: "networkidle" });
  await page.waitForFunction((attribute) => {
    window.dispatchEvent(new Event("beforeprint"));
    return document.documentElement.hasAttribute(attribute);
  }, PRINT_MODE_ATTRIBUTE);
  await page.evaluate(() => document.fonts.ready);
  if (goals) {
    await page.evaluate(() =>
      document.documentElement.setAttribute("data-print-goals", ""),
    );
  }

  const common = {
    printBackground: true,
    preferCSSPageSize: false,
    margin: { top: "12mm", right: "12mm", bottom: "12mm", left: "12mm" },
  };
  const targets = [
    {
      format: "A4",
      path: goals ? "resume-goals.pdf" : "public/to-quoc-bao-resume.pdf",
    },
  ];

  for (const t of targets) {
    await page.pdf({ ...common, ...t });
    const buf = readFileSync(t.path);
    const head = buf.subarray(0, 4).toString("ascii");
    if (head !== "%PDF" || statSync(t.path).size < 1024) {
      throw new Error(
        `Invalid PDF written: ${t.path} (head=${head}, size=${statSync(t.path).size})`,
      );
    }
    console.log(`✓ ${t.path} (${statSync(t.path).size} bytes)`);
  }
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  server.close();
  await browser?.close();
  await app.close();
}
