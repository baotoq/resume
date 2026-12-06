# 1. Keep tech icon and company logo lookups separate

Date: 2026-12-06

## Status

Accepted

## Context

`resume.md` values are matched to visuals in two places:

- `TECH_ICON_MAP` in `src/components/techstack-icons/TechStackIcons.tsx`, keyed by `tech_stack` value after `.toLowerCase().trim()`. A miss falls back to a text Badge.
- `COMPANY_LOGO_MAP` in `src/components/company-logos/LogoImage.tsx`, keyed by the exact `company` string. A miss falls back to `<img src={logo_url}>`, and every experience entry has a `logo_url`.

An architecture review suggested merging them into one "brand mark lookup" with one key rule, so a typo in either fails loudly.

## Decision

Keep the two lookups separate. Catch drift with data-contract tests instead:

- `TechStackIcons.test.tsx` renders every `tech_stack` value in `resume.md` and fails if any falls back to a text Badge.
- `src/lib/resume.test.ts` fails if a local `logo_url` has no file in `public/`.

## Consequences

- Tech icons and company logos have different fallbacks (text vs. a real logo image), so a shared lookup would be one interface over two unrelated behaviours: a seam with a single real adapter on each side.
- A company-name typo is not caught, but it still renders the entry's `logo_url` image, so it is not a visible failure.
- Adding a tech to `resume.md` without an icon fails a unit test, which points at `TECH_ICON_MAP`.
