<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

Always use Context7 when I need library/API documentation, code generation, setup or configuration steps without me having to explicitly ask.

Use the project’s Playwright MCP for interactive browser checks against the running dev server. Use `pnpm test:e2e` for repeatable smoke checks. See the README for client setup and plugin installation.

## Commands

Only the user may force-push. Finish and verify any requested rebase locally and leave a non-fast-forward remote update to the user.

```bash
pnpm dev         # start dev server on http://localhost:3000
pnpm build       # production build
pnpm lint        # biome check (linter)
pnpm format      # biome format --write
pnpm test        # vitest unit tests (single run)
pnpm test:watch  # vitest watch mode
pnpm test:e2e    # playwright e2e (smoke)
pnpm test:all    # unit + e2e
```

Unit tests are co-located with source as `*.test.ts(x)`. E2E tests live in `e2e/`. CI runs lint → unit → build → e2e on PRs.

## Architecture

Next.js 16 (App Router) + React 19 + Tailwind CSS 4 + TypeScript. Single-page resume site.

**Data flow:** The static page calls `loadResume()` in `src/lib/resume.ts`. The loader reads the YAML frontmatter in `src/data/resume.md` with `gray-matter`, validates it with `ResumeSchema` from `src/lib/resume-schema.ts`, and returns the resume data and contact details.

**Dates:** resume dates are month-resolution `"YYYY-MM"` strings (`endDate: null` = ongoing). All date formatting/duration logic lives in `src/lib/dates.ts` — don't parse `"YYYY-MM"` anywhere else.

**Contact info** (`EMAIL`, `PHONE`) comes from environment variables, not the markdown file.

**`skills` field** in `ResumeData` is `Record<string, string>` — keys are category labels, values are comma-separated skill strings.

**Adding a new tech icon:** Add entry to `TECH_ICON_MAP` in `src/components/techstack-icons/TechStackIcons.tsx`. Key must match `tech_stack` values after `.toLowerCase().trim()`. Use `react-devicons` if available; otherwise create a custom SVG component in `src/components/techstack-icons/`.

**Tech stack icon design rules** (apply to every icon in a `[data-tech-stack]` row):

- **Box:** each icon renders at 40px tall. Its artwork should touch both the top and the bottom edge. Artwork whose shape cannot fill the height (wide wordmarks such as neo4j, aws, dapr) is centered vertically instead. A wide label may widen the box (PostgreSQL is 45px) rather than shrink the text.
- **Labels below the mark:** the baseline sits on the box bottom, so labels line up across the row. Descenders (g, p, y, the tail of Q) hang below the box: the viewBox ends at the baseline and the `<svg>` has `overflow="visible"` (Dapper, GraphQL, gRPC, MongoDB, MSSQL, MySQL, OpenSearch, OpenTelemetry, PostgreSQL, Vue). All-caps wordmarks (Jaeger, Prometheus, OpenTracing) have no descenders. Arial bold, about 21% of the box height (`fontSize="27"` in a 128 viewBox). Leave about 6 viewBox units (~2px) between the mark and the label. Deliberate exceptions: the Dapper, gRPC and Vue marks do not reach the top (Dapper and gRPC are smaller and centered above their labels; Vue keeps its library size and is moved down so its baseline sits on the bottom).
- **Brand wordmarks:** when the brand has its own wordmark, use its paths instead of Arial text, in brand colors. Take the artwork from the brand owner (brand page, press kit, `cncf/artwork`), not from icon libraries, and check it is current: GraphQL (graphql.org stacked logo), Grafana (mark and "Grafana" from grafana.com, flat `#FF671D`), Flux, Jaeger, OpenTracing, Prometheus and OpenTelemetry (`cncf/artwork`), Splunk (splunk.com, without "by Cisco"), RabbitMQ (rabbitmq.com, mark stacked over "RabbitMQ", without "by VMware Tanzu" and the ™), Testcontainers (testcontainers.com, cube stacked over "Test" / "containers" on two lines so the icon stays about 48px wide, without the ®; its dark purple `#361E5B` gets a light `#d8cff0` in dark mode). OpenSearch stacks the official mark over the "OpenSearch" wordmark from opensearch.org (light: `#005EB8` / `#003B5C`; dark: `#00A3E0` / `#B9D9EB`). OpenTracing and Jaeger are recomposed so their wordmarks reach about 7px at 40px height (OpenTracing: smaller mark over "OPEN" / "TRACING"; Jaeger: wordmark scaled 1.3×). OpenTelemetry is a custom compact lockup on two lines: as in the official horizontal logo, the telescope's ring is the "O" of "Open", followed by "pen"; "Telemetry" sits below, right-aligned with "pen". The text is scaled to 0.85 of the ring so the icon stays about 53px wide, and "Telemetry" has a wider knockout (`strokeWidth` 60) so the eyepiece does not show between its letters. Deliberate exceptions: Redis keeps the classic cube with the gray rounded "redis" wordmark (the 2024 script logo was rejected); MySQL, gRPC and Go wordmark paths come from `react-devicons`. Kubernetes shows a short "k8s" label in brand blue under the wheel. Thin wordmarks are thickened with a stroke in their own fill color (`strokeLinejoin="round"`, about 0.45px at 40px), not swapped for a bolder font: GraphQL, gRPC, Flux, RabbitMQ, Vue. Their colors live in classes in `globals.css` (`.redis-wordmark`, `.mysql-sql`, `.grpc-wordmark`, `.go-wordmark`, `.k8s-wordmark`) with `light-dark()` variants.
- **Label color:** one variable, `--tech-label` in `src/app/globals.css` (light `#374151`, dark `#edf2f7`). Custom Arial labels use `fill="currentColor"`; never hard-code their color. Dark or neutral text inside `react-devicons` artwork is routed to the same variable by the grouped `[data-tech-stack] [fill="…"]` rule.
- **Dark mode:** no light pill behind icons. Brand colors stay; a brand color too dark for the dark card gets a lighter `light-dark()` variant (Dapr `#0D2192` → white, its official white variant from `cncf/artwork`, MySQL `#00618A` → `#5fb0d4`, Docker whale and container outline → light `#d4eef1`, so the container edges stay visible on the dark card; the waterline and eye ring (`.docker-detail`) stay `#3a4d54` so the eye does not disappear). Logos whose official artwork has a separate dark-background version (Jaeger) render both variants inside the icon with the `logo-light` / `logo-dark` classes. Holes that would show the dark card get a white fill behind them: a `<circle>` behind the Kubernetes wheel, a hexagon `<polygon>` behind the GraphQL mark. Check that main shapes reach at least 3:1 contrast on both card backgrounds. When the brand publishes its own light and dark colors, use those (React: `#087ea4` light, `#58c4dc` dark, from react.dev). Brand oranges and greens usually fail on the light card: give them a darker light-theme variant (OpenTelemetry `#b07800`, Grafana `#e0560f`, Splunk chevron `#4f8a2a`, MySQL "SQL" `#b87200`, RabbitMQ orange `#e05a00` and gray "MQ" `#6f7a75`).
- **Library icons that do not fill the box:** add a factor to `ICON_FIT_SCALE` in `TechStackIcons.tsx` (it scales the icon and adds side margin) instead of editing the library. If an icon needs more than scaling (recoloring one part, a label, a crop), copy its paths into a custom component. When only the viewBox has to change (a crop or a vertical shift, as for Vue and MSSQL), the custom component renders the library icon's children inside its own `<svg>` instead of copying them: `react-devicons` fixes the viewBox, and a nested library `<svg>` does not size in viewBox units.
- **Label size:** at the 40px render, every label (Arial or brand wordmark) should read at about 6.5–7.5px letter height. A brand wordmark that comes out smaller is scaled up on its own, and it may overlap the bottom of the mark (MySQL over the dolphin's tail, PostgreSQL under the elephant, MongoDB under the leaf, OpenTelemetry under the telescope). Overlapping text gets a copy of its paths behind it with the `icon-knockout` class (fill and stroke `var(--card)`, `strokeWidth` 4–34 in its own units) so the mark is cut away around the letters. MongoDB is a custom component built from the `react-devicons` paths for this reason.
- **Spacing between icons:** the row uses `gap-2` (8px), and the visible gap between two icons' artwork must also be 8px (±0.5). An icon whose artwork leaves more than ~1px of empty space at its sides gets an entry in `ICON_SIDE_TRIM` in `TechStackIcons.tsx` ([left, right] px, measured on the rendered artwork), which pulls its neighbours closer with negative margins. A trim must stay below the 8px gap so no two icon boxes overlap: overlapping boxes with hover transforms jitter while scrolling in WebKit (iPhone). An icon with more empty space than that gets its `viewBox` cropped instead (Flux, Go, Dapper).
- **Custom icon components:** `viewBox="0 0 128 128"` (or the 40×40 tile used by .NET and EF Core). Icons built from an official lockup (OpenTelemetry, OpenTracing, Jaeger, Prometheus, Grafana, GraphQL, Splunk) and icons whose label is wider than the mark (Cosmos DB, PostgreSQL, MongoDB, Azure DevOps, Azure Service Bus) use a viewBox cropped to the artwork instead, with `width` scaled from the 40px height by the viewBox ratio; ids for gradients and clip paths from `useId()`, nested `<svg>` used only for cropping gets `aria-hidden="true"`.
- **Order in `tech_stack`:** backend (.NET, EF Core, Dapper, Go) → API (GraphQL, gRPC, Dapr) → frontend (React, Vue) → messaging (RabbitMQ, Azure Service Bus) → data (MSSQL, MySQL, PostgreSQL, MongoDB, Cosmos DB, Neo4j, Redis, OpenSearch) → observability (OpenTelemetry, OpenTracing, Jaeger, Prometheus, Splunk, Grafana) → infrastructure (Docker, Kubernetes, FluxCD, Terraform) → cloud (AWS, Azure) → dev tools (Testcontainers, GitHub, Azure DevOps, Claude). Keep every company's list in this order; the print layout lists them as written.

**Adding a company logo:** Add an SVG component in `src/components/company-logos/` and register it in `COMPANY_LOGO_MAP` in `LogoImage.tsx` (key = exact `company` string from resume data). Falls back to `<img src={logo_url}>` for unregistered companies.

**shadcn/ui:** Style `new-york`, base color `neutral`, CSS variables enabled. Add components via `pnpm dlx shadcn add <component>`; they land in `src/components/ui/`. Do not hand-edit generated files — re-run the CLI instead.

**Bullet formatting:** Supports `**bold**` and `*italic*` markdown inline — rendered via `HighlightedBullet` component.

**Animations:** Wrap sections in `<AnimateIn delay={n}>` (CSS transitions and IntersectionObserver). Delay is in seconds; stagger by 0.1 between sections.

## Behavioral Guidelines

**Tradeoff:** These guidelines bias toward caution over speed. For trivial tasks, use judgment.

### 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:
- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

### 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

### 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:
- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:
- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

### 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:
- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:
```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.


<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
