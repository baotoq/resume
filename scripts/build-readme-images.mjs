// Export the tech stack icons and the earned certification badges, each grouped
// in cards, as self-contained SVGs per theme, for embedding where the site's CSS
// is not available (the GitHub profile README).
import { once } from "node:events";
import { readFileSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { chromium } from "@playwright/test";
import matter from "gray-matter";
import next from "next";

// GitHub's page backgrounds, so knockouts blend in where the images are shown,
// and its border colors for the group cards.
const THEMES = [
  { scheme: "light", card: "#ffffff", border: "#d0d7de" },
  { scheme: "dark", card: "#0d1117", border: "#30363d" },
];
const WIDTH = 720;
// Names as in tech_stack. A tech that is in no group is left out.
const GROUPS = [
  ["Backend", [".NET", "EF Core", "Go"]],
  ["API", ["GraphQL", "gRPC", "Dapr"]],
  ["Frontend", ["React", "Vue"]],
  ["Messaging", ["RabbitMQ", "Azure Service Bus"]],
  [
    "Data",
    [
      "MSSQL",
      "MySQL",
      "PostgreSQL",
      "MongoDB",
      "Cosmos DB",
      "Neo4j",
      "Redis",
      "OpenSearch",
    ],
  ],
  ["Observability", ["OpenTelemetry", "Jaeger"]],
  ["Infrastructure", ["Docker", "Kubernetes", "FluxCD", "Terraform"]],
  ["Cloud", ["AWS", "Azure"]],
  ["Dev tools", ["Testcontainers", "GitHub", "Claude"]],
];

async function exportIcons({ card, border, width: rootWidth, groups, stacks }) {
  const DEFAULTS = {
    "fill-opacity": "1",
    "fill-rule": "nonzero",
    stroke: "none",
    "stroke-width": "1px",
    "stroke-opacity": "1",
    "stroke-linejoin": "miter",
    "stroke-linecap": "butt",
    "stop-opacity": "1",
    opacity: "1",
  };
  const PAINT = ["fill", ...Object.keys(DEFAULTS)];
  const TEXT = ["font-family", "font-size", "font-weight", "text-anchor"];
  const propsFor = (el) => {
    const tag = el.localName;
    if (tag === "stop") return ["stop-color", "stop-opacity"];
    return tag === "text" || tag === "tspan" ? [...PAINT, ...TEXT] : PAINT;
  };
  const rows = [...document.querySelectorAll("[data-tech-stack]")];
  if (rows.length !== stacks.length) {
    throw new Error(
      `${rows.length} tech rows on the page, ${stacks.length} in resume.md`,
    );
  }
  const items = new Map();
  rows.forEach((row, r) => {
    [...row.children].forEach((item, i) => {
      const key = stacks[r][i].toLowerCase();
      if (item.querySelector("svg") && !items.has(key)) items.set(key, item);
    });
  });

  const font =
    "font:600 11px/1 -apple-system,'Segoe UI',Helvetica,Arial,sans-serif;letter-spacing:0.06em;text-transform:uppercase;color:var(--tech-label)";
  const root = document.createElement("div");
  root.style.cssText = `display:flex;flex-wrap:wrap;gap:12px;width:${rootWidth}px;--card:${card}`;
  const labels = [];
  const cards = [];
  for (const [label, techs] of groups) {
    const present = techs.filter((tech) => items.has(tech.toLowerCase()));
    if (!present.length) continue;
    const group = document.createElement("div");
    group.style.cssText = `border:1px solid ${border};border-radius:10px;padding:10px 14px 12px`;
    const caption = document.createElement("div");
    caption.textContent = label;
    caption.style.cssText = `${font};margin-bottom:8px;opacity:0.75`;
    const row = document.createElement("div");
    row.setAttribute("data-tech-stack", "");
    row.className = "flex items-center gap-2 justify-start";
    row.style.cssText = "padding:0;max-width:none";
    for (const tech of present) {
      row.append(items.get(tech.toLowerCase()).cloneNode(true));
    }
    group.append(caption, row);
    root.append(group);
    labels.push(caption);
    cards.push(group);
  }
  document.body.append(root);

  const origin = root.getBoundingClientRect();
  let width = 0;
  let height = 0;
  const parts = [];
  const n = (v) => v.toFixed(2);
  for (const group of cards) {
    const r = group.getBoundingClientRect();
    const x = r.left - origin.left;
    const y = r.top - origin.top;
    width = Math.max(width, x + r.width);
    height = Math.max(height, y + r.height);
    parts.push(
      `<rect x="${n(x + 0.5)}" y="${n(y + 0.5)}" width="${n(r.width - 1)}" height="${n(r.height - 1)}" rx="10" fill="none" stroke="${border}"/>`,
    );
  }
  for (const caption of labels) {
    const r = caption.getBoundingClientRect();
    const style = getComputedStyle(caption);
    const text = caption.textContent.toUpperCase();
    const range = document.createRange();
    range.selectNodeContents(caption);
    width = Math.max(width, range.getBoundingClientRect().right - origin.left);
    parts.push(
      `<text x="${n(r.left - origin.left)}" y="${n(r.top - origin.top + r.height / 2)}" dominant-baseline="central" font-family="${style.fontFamily.replaceAll('"', "'")}" font-size="${style.fontSize}" font-weight="${style.fontWeight}" letter-spacing="${style.letterSpacing}" fill="${style.color}" fill-opacity="${style.opacity}">${text}</text>`,
    );
  }
  for (const svg of root.querySelectorAll(
    "[data-tech-stack] > * svg:not(svg svg)",
  )) {
    const rect = svg.getBoundingClientRect();
    for (const el of svg.querySelectorAll("*")) {
      const r = el.getBoundingClientRect();
      if (r.width || r.height) {
        width = Math.max(width, r.right - origin.left);
        height = Math.max(height, r.bottom - origin.top);
      }
    }
    const copy = svg.cloneNode(true);
    const sources = [svg, ...svg.querySelectorAll("*")];
    const targets = [copy, ...copy.querySelectorAll("*")];
    sources.forEach((source, i) => {
      const style = getComputedStyle(source);
      if (style.display === "none") {
        targets[i].setAttribute("data-drop", "");
        return;
      }
      for (const prop of propsFor(source)) {
        const value = style.getPropertyValue(prop);
        if (value && value !== DEFAULTS[prop]) {
          targets[i].setAttribute(prop, value);
        } else {
          targets[i].removeAttribute(prop);
        }
      }
      targets[i].removeAttribute("class");
      targets[i].removeAttribute("style");
    });
    for (const el of copy.querySelectorAll("[data-drop]")) el.remove();
    // An SVG shown through <img> loads no external resources, so embed them.
    for (const image of copy.querySelectorAll("image")) {
      const blob = await (await fetch(image.getAttribute("href"))).blob();
      const dataUrl = await new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.readAsDataURL(blob);
      });
      image.setAttribute("href", dataUrl);
    }
    copy.setAttribute("x", n(rect.left - origin.left));
    copy.setAttribute("y", n(rect.top - origin.top));
    copy.setAttribute("width", n(rect.width));
    copy.setAttribute("height", n(rect.height));
    copy.setAttribute("overflow", "visible");
    parts.push(copy.outerHTML);
  }
  root.remove();

  const w = Math.ceil(width);
  const h = Math.ceil(height);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${parts.join("")}</svg>\n`;
}

async function exportCertCard({ border, width: rootWidth }) {
  const visible = (el) =>
    el.getClientRects().length > 0 &&
    getComputedStyle(el).visibility !== "hidden";
  const triggers = [
    ...document.querySelectorAll("#certifications .cert-trigger"),
  ].filter(visible);
  const SCALE = 2;
  const PAD = 4;
  const groups = new Map();
  for (const trigger of triggers) {
    const img = [...trigger.querySelectorAll("img")].find(visible);
    if (!img) continue;
    img.loading = "eager";
    await img.decode();
    const r = img.getBoundingClientRect();
    // Bake the badge's CSS filter (edge contrast, drop shadow) into the image.
    const filter = getComputedStyle(trigger).filter.replace(
      /(-?\d*\.?\d+)px/g,
      (_, v) => `${v * SCALE}px`,
    );
    const canvas = document.createElement("canvas");
    canvas.width = (r.width + PAD * 2) * SCALE;
    canvas.height = (r.height + PAD * 2) * SCALE;
    const ctx = canvas.getContext("2d");
    if (filter !== "none") ctx.filter = filter;
    ctx.drawImage(
      img,
      PAD * SCALE,
      PAD * SCALE,
      r.width * SCALE,
      r.height * SCALE,
    );
    const badge = document.createElement("img");
    badge.src = canvas.toDataURL("image/png");
    badge.style.cssText = `display:block;width:${r.width + PAD * 2}px;height:${r.height + PAD * 2}px`;
    const label =
      trigger.parentElement.parentElement.querySelector("h3")?.textContent ??
      "";
    groups.set(label, [...(groups.get(label) ?? []), badge]);
  }

  const font =
    "font:600 11px/1 -apple-system,'Segoe UI',Helvetica,Arial,sans-serif;letter-spacing:0.06em;text-transform:uppercase;color:var(--tech-label)";
  const root = document.createElement("div");
  root.style.cssText = `display:flex;flex-wrap:wrap;gap:12px;width:${rootWidth}px`;
  for (const [label, badges] of groups) {
    const group = document.createElement("div");
    group.style.cssText = `display:flex;flex-direction:column;border:1px solid ${border};border-radius:10px;padding:10px 10px 8px`;
    const caption = document.createElement("div");
    caption.textContent = label;
    caption.style.cssText = `${font};margin:0 4px 6px;opacity:0.75`;
    const row = document.createElement("div");
    // Cards in a row share the tallest card's height: center the badges in it.
    row.style.cssText =
      "display:flex;flex:1;align-items:center;justify-content:center";
    row.append(...badges);
    group.append(caption, row);
    root.append(group);
  }
  document.body.append(root);
  await Promise.all([...root.querySelectorAll("img")].map((i) => i.decode()));

  const origin = root.getBoundingClientRect();
  const n = (v) => v.toFixed(2);
  let width = 0;
  let height = 0;
  const parts = [];
  for (const group of root.children) {
    const r = group.getBoundingClientRect();
    const x = r.left - origin.left;
    const y = r.top - origin.top;
    width = Math.max(width, x + r.width);
    height = Math.max(height, y + r.height);
    parts.push(
      `<rect x="${n(x + 0.5)}" y="${n(y + 0.5)}" width="${n(r.width - 1)}" height="${n(r.height - 1)}" rx="10" fill="none" stroke="${border}"/>`,
    );
    const caption = group.firstChild;
    const c = caption.getBoundingClientRect();
    const style = getComputedStyle(caption);
    parts.push(
      `<text x="${n(c.left - origin.left)}" y="${n(c.top - origin.top + c.height / 2)}" dominant-baseline="central" font-family="${style.fontFamily.replaceAll('"', "'")}" font-size="${style.fontSize}" font-weight="${style.fontWeight}" letter-spacing="${style.letterSpacing}" fill="${style.color}" fill-opacity="${style.opacity}">${caption.textContent.toUpperCase()}</text>`,
    );
    for (const badge of group.querySelectorAll("img")) {
      const b = badge.getBoundingClientRect();
      parts.push(
        `<image href="${badge.src}" x="${n(b.left - origin.left)}" y="${n(b.top - origin.top)}" width="${n(b.width)}" height="${n(b.height)}"/>`,
      );
    }
  }
  root.remove();

  const w = Math.ceil(width);
  const h = Math.ceil(height);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${parts.join("")}</svg>\n`;
}

const { data } = matter(readFileSync("src/data/resume.md", "utf8"));
const stacks = data.experience.map((job) => job.tech_stack ?? []);

const grouped = new Set(GROUPS.flatMap(([, techs]) => techs));
for (const tech of new Set(stacks.flat())) {
  if (!grouped.has(tech)) console.log(`- ${tech}: in no group, left out`);
}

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

  for (const { scheme, card, border } of THEMES) {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 900 },
      colorScheme: scheme,
      reducedMotion: "reduce",
    });
    const page = await context.newPage();
    // See build-pdf.mjs: the Go /api/github function is not served here.
    await page.route("**/api/github", (route) => route.abort());
    await page.goto(base, { waitUntil: "networkidle" });
    await page.evaluate((theme) => {
      document.documentElement.dataset.theme = theme;
      return document.fonts.ready;
    }, scheme);
    const outputs = {
      [`public/tech-stack-${scheme}.svg`]: await page.evaluate(exportIcons, {
        card,
        border,
        width: WIDTH,
        groups: GROUPS,
        stacks,
      }),
    };
    outputs[`public/certifications-${scheme}.svg`] = await page.evaluate(
      exportCertCard,
      { border, width: WIDTH },
    );
    for (const [path, content] of Object.entries(outputs)) {
      writeFileSync(path, content);
      if (statSync(path).size < 1024) {
        throw new Error(`Image looks empty: ${path}`);
      }
      console.log(`✓ ${path} (${statSync(path).size} bytes)`);
    }
    await context.close();
  }
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  server.close();
  await browser?.close();
  await app.close();
}
