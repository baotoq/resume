# Domain context

Glossary of domain terms. Use these names in code, docs, and architecture reviews.

- **Resume date** — a month-resolution `"YYYY-MM"` string used for all dates in resume data (experience, education, certifications). `endDate === null` means ongoing, rendered as "Present". The representation is owned by `src/lib/dates.ts`; no other module parses it. Rendered at month precision ("Jan 2024") for experience and certifications, and at year precision ("2015") for education; precision is chosen by the caller, never by slicing the string.
- **Contact info** — the email and phone shown on the page. Comes from the `EMAIL` / `PHONE` environment variables, never from `resume.md`; attached by the Resume loading module (`src/lib/resume.ts`). Empty string means not shown.
