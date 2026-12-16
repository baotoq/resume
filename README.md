# Personal Resume Site

A single-page, statically generated resume site built with modern web technologies to be fast, accessible, and easily printable/exportable to PDF.

## Tech Stack
- **Framework:** Next.js 16 (App Router)
- **UI Library:** React 19
- **Styling:** Tailwind CSS 4 + shadcn/ui
- **Language:** TypeScript
- **Animations:** Framer Motion
- **Testing:** Vitest (Unit) + Playwright (E2E)

## Architecture & Data Flow

The content of the resume is completely decoupled from the UI components.
- **Resume Data:** The primary data source is `src/data/resume.md`. It uses YAML frontmatter (parsed via `gray-matter`) to populate the site's content at request/build time. 
- **Type Safety:** The parsed data is validated and typed against a Zod schema (`src/lib/resume-schema.ts`) and injected into the page as `ResumeData`.
- **Environment Variables:** Set `EMAIL` and `PHONE` in Vercel for deployments and in `.env.local` for local builds. These values are public on the page and in the downloaded PDF. CI uses sample contact details.

## Commands

```bash
# Development
pnpm dev         # start dev server on http://localhost:3000

# Building
pnpm build       # production static build
pnpm build:pdf   # generate a PDF version of the resume locally

# Formatting & Linting
pnpm lint        # biome check (linter)
pnpm format      # biome format --write

# Testing
pnpm test        # vitest unit tests (single run)
pnpm test:watch  # vitest watch mode
pnpm test:e2e    # playwright e2e (smoke)
pnpm test:all    # run both unit and e2e tests
```

## Coding agents

`AGENTS.md` contains the shared project instructions. The skills kept in this repo live in `.agents/skills/`. Claude Code and VS Code discover those same files through links under `.claude/skills/` and `.github/skills/`.

From the repo root, run `pnpm install`, `pnpm exec playwright install chromium`, and `pnpm dev`. Trust the workspace in the client so it can load the project MCP configuration.

| Client | MCP configuration |
| --- | --- |
| Codex | `.codex/config.toml` |
| Claude Code, Copilot CLI, and Copilot in VS Code | `.mcp.json` |

Ask the agent to look up Playwright MCP's `browser_navigate` with Context7, then open `http://localhost:3000` with Playwright and report the main heading. `pnpm test:e2e` runs the app smoke tests.

If Copilot CLI skips project MCP discovery, start the session with `copilot --additional-mcp-config @.mcp.json`.

These skills come from upstream plugins:

| Plugin | Skills |
| --- | --- |
| [`mattpocock-skills@mattpocock`](https://github.com/mattpocock/skills) | `improve-codebase-architecture`, `tdd` |
| [`ui-ux-pro-max@ui-ux-pro-max-skill`](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) | `ui-ux-pro-max` |
| [`developer-essentials@claude-code-workflows`](https://github.com/wshobson/agents/tree/main/plugins/developer-essentials) | `e2e-testing-patterns` |
| [`frontend-mobile-development@claude-code-workflows`](https://github.com/wshobson/agents/tree/main/plugins/frontend-mobile-development) | `tailwind-design-system` |

If a plugin is absent after trusting the workspace, install it with `codex plugin add <plugin-id>`, `claude plugin install --scope project <plugin-id>`, or `copilot plugin install <plugin-id>` and start a new session. In VS Code, use **Chat: Install Plugin From Source** with the upstream source in the table. Keep personal Claude plugins and tool permissions in user settings or `.claude/settings.local.json`.

## Customizing the Resume

### Editing Content
To update job experience, education, or bio, modify the YAML frontmatter inside `src/data/resume.md`. The UI will automatically reflect the changes.

### Adding a New Tech Icon
1. Find or create the SVG component (e.g., using `react-devicons`).
2. Add a new entry to `TECH_ICON_MAP` in `src/components/techstack-icons/TechStackIcons.tsx`. 
   *(Note: The key must match the `tech_stack` value in your YAML file after it is `.toLowerCase().trim()`'d).*

### Adding a Company/Education Logo
1. Save the new logo (preferably SVG or an optimized format).
2. Add a new component in `src/components/company-logos/` or reference the URL directly in the YAML `logo_url` field (such as in Education entries).
3. If using an SVG component, register it in the `COMPANY_LOGO_MAP` inside `src/components/company-logos/LogoImage.tsx` (the key must exactly match the `company` string from your resume data). If it's not registered, the component will fall back to using a standard `<img src={logo_url} />`.

## PDF Generation

Vercel runs the build command in `vercel.json` on each deployment. After Next.js builds the site, Playwright uses bundled Chromium on Vercel Linux to print the production page to `public/to-quoc-bao-resume.pdf`. The file is ignored by Git and served at `/to-quoc-bao-resume.pdf`.

To generate the download locally after a fresh checkout or a content change, run the following with Playwright Chromium installed.

```bash
pnpm build
pnpm build:pdf
```

### Monthly refresh

Create a [Vercel Deploy Hook](https://vercel.com/docs/deploy-hooks) for `master` and save its URL as the GitHub Actions repository secret `VERCEL_DEPLOY_HOOK`. Keep the URL private. On the first day of each month at 03:00 UTC, GitHub Actions calls the hook to refresh ongoing job durations on the site and in the PDF. Without the secret, the scheduled job fails. Regular Git deployments work independently.
