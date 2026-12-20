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
- **Labels below the mark:** baseline sits on the box bottom; if the word has descenders (g, p, y), the descender touches the bottom instead (Dapper, GraphQL, PostgreSQL). Arial bold, about 21% of the box height (`fontSize="27"` in a 128 viewBox). Leave about 6 viewBox units (~2px) between the mark and the label. Deliberate exceptions: the Redis label is larger (`fontSize="30"`), the MySQL label sits slightly higher, and the Dapper and gRPC marks are smaller and centered above their labels.
- **Label color:** one variable, `--tech-label` in `src/app/globals.css` (light `#374151`, dark `#edf2f7`). Custom labels use `fill="currentColor"`; never hard-code a label color. Dark or neutral text inside `react-devicons` artwork is routed to the same variable by the grouped `[data-tech-stack] [fill="…"]` rule.
- **Dark mode:** no light pill behind icons. Brand colors stay; a brand color too dark for the dark card gets a lighter `light-dark()` variant (Dapr `#0D2192` → `#a5b4fc`, MySQL `#00618A` → `#5fb0d4`, Docker whale outline → `#2a8db3`). Holes that would show the dark card (the Kubernetes wheel) get a white disc behind them. Check that main shapes reach at least 3:1 contrast on both card backgrounds.
- **Library icons that do not fill the box:** add a factor to `ICON_FIT_SCALE` in `TechStackIcons.tsx` (it scales the icon and adds side margin) instead of editing the library. If an icon needs more than scaling (recoloring one part, a label, a crop), copy its paths into a custom component.
- **Custom icon components:** `viewBox="0 0 128 128"` (or the 40×40 tile used by .NET and EF Core), ids for gradients and clip paths from `useId()`, nested `<svg>` used only for cropping gets `aria-hidden="true"`.
- **Order in `tech_stack`:** backend (.NET, EF Core, Dapper, Go) → API (GraphQL, gRPC, Dapr) → frontend (React, Vue) → data (MSSQL, MySQL, PostgreSQL, MongoDB, Cosmos DB, Neo4j, Redis) → observability (ELK Stack, Grafana) → infrastructure (Docker, Kubernetes, FluxCD, Terraform) → cloud (AWS, Azure) → dev tools (GitHub, Claude). Keep every company's list in this order; the print layout lists them as written.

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
