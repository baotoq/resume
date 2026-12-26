# Personal Resume Site

A single-page, statically generated resume site built with modern web technologies to be fast, accessible, and easily printable/exportable to PDF.

## Tech Stack
- **Framework:** Next.js 16 (App Router)
- **UI Library:** React 19
- **Styling:** Tailwind CSS 4 + shadcn/ui
- **Languages:** TypeScript and Go
- **Animations:** CSS transitions, IntersectionObserver and React View Transitions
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

From the repo root, run `pnpm install`, `pnpm exec playwright install chromium webkit`, and `pnpm dev`. Trust the workspace in the client so it can load the project MCP configuration.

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

## Private diagrams

The Upmesh card has a button that opens password-protected diagrams. The repo only holds encrypted copies (`src/data/diagrams/*.png.enc`, AES-256-GCM). `POST /api/diagrams` checks the password and sets a signed, HTTP-only cookie for 12 hours; `GET /api/diagrams/<name>` decrypts the image for a valid cookie.

Set these in Vercel for deployments and in `.env.local` for local use. Without them the dialog says the diagrams are not available.

- `SERVICE_MAP_KEY`: 64 hex characters, from `openssl rand -hex 32`
- `SERVICE_MAP_PASSWORD`: the password you give to people. Use a long random one, as the API does not limit attempts.

To add or replace a diagram, run `pnpm encrypt:diagram <name>.png` and commit the encrypted file. A new one also needs its name in `NameSchema` (`src/app/api/diagrams/[name]/route.ts`) and an entry under `diagrams` in `resume.md`. A new key means encrypting every diagram again. Never commit the original images.

## GitHub activity

Vercel serves `api/github.go` at `/api/github`. It fetches public repositories and followers for `baotoq` and counts stars on non-fork repositories. The response can be cached at the edge for one hour. If GitHub is unavailable the profile link still works.

For local stats, start `go run ./cmd/resume-stats` with Go 1.24 or newer, then run `LOCAL_GITHUB_STATS=1 pnpm dev` in another terminal. Plain `pnpm dev` runs without the stats card or Go. Run `go test ./...` to test the API without contacting GitHub.

## PDF Generation

The light print layout uses employer names, technologies, contact URLs and certifications as text in reading order. Theme controls, gallery images and live stats stay on screen.


Vercel runs the build command in `vercel.json` on each deployment. After Next.js builds the site, Playwright uses bundled Chromium on Vercel Linux to print the production page to `public/to-quoc-bao-resume.pdf`. The file is ignored by Git and served at `/to-quoc-bao-resume.pdf`.

To generate the download locally after a fresh checkout or a content change, run the following with Playwright Chromium installed.

```bash
pnpm build
pnpm build:pdf
```
