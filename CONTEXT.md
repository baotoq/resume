# Domain context

Glossary of domain terms. Use these names in code, docs, and architecture reviews.

- **Resume date** — a month-resolution `"YYYY-MM"` string used for all dates in resume data (experience, education, certifications). `endDate === null` means ongoing, rendered as "Present". The representation is owned by `src/lib/dates.ts`; no other module parses it. Rendered at month precision ("Jan 2024") for experience and certifications, and at year precision ("2015") for education; precision is chosen by the caller, never by slicing the string.
- **Contact info** — the email and phone shown on the page. Comes from the `EMAIL` / `PHONE` environment variables, never from `resume.md`; attached by the Resume loading module (`src/lib/resume.ts`). Empty string means not shown.
- **Print mode** — the compact, animation-free layout used for the PDF and for browser printing. Signalled only by `data-print` on `<html>`, set by the page on `beforeprint` and removed on `afterprint`; owned by `src/lib/print-mode.ts`. CSS targets it via `[data-print]` or Tailwind's `print:` variant (redefined to follow the attribute). Sections declare intent with `data-pdf-hidden`; nothing else toggles it.
