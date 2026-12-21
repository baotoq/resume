/** biome-ignore-all lint/performance/noImgElement: cert badges are small static images, logo_url may also be external */

import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { formatMonth } from "@/lib/dates";
import type { CertificationEntry } from "@/lib/resume-schema";
import { cn } from "@/lib/utils";
import { UpcomingCertsToggle } from "./components/UpcomingCertsToggle";
import { WrapRow } from "./components/WrapRow";

interface CertificationsSectionProps {
  certifications: CertificationEntry[];
}

function CertLogo({
  entry,
  className,
}: {
  entry: CertificationEntry;
  className: string;
}) {
  if (entry.logo_url) {
    const imgClass = cn("shrink-0 rounded-md object-contain", className);
    if (!entry.logo_url_light) {
      return (
        <img src={entry.logo_url} alt="" loading="lazy" className={imgClass} />
      );
    }
    return (
      <>
        <img
          src={entry.logo_url_light}
          alt=""
          loading="lazy"
          className={cn("logo-light", imgClass)}
        />
        <img
          src={entry.logo_url}
          alt=""
          loading="lazy"
          className={cn("logo-dark", imgClass)}
        />
      </>
    );
  }
  const label = entry.abbrev ?? entry.name.slice(0, 3).toUpperCase();
  return (
    <div
      className={cn(
        "accent-gradient-bg flex shrink-0 items-center justify-center rounded-md text-white font-bold text-xs",
        className,
      )}
    >
      {label}
    </div>
  );
}

function fullName(entry: CertificationEntry) {
  const prefix = `${entry.abbrev}: `;
  return entry.abbrev && entry.name.startsWith(prefix)
    ? entry.name.slice(prefix.length)
    : entry.name;
}

function validity(entry: CertificationEntry) {
  if (entry.expiresDate) return `Valid until ${formatMonth(entry.expiresDate)}`;
  if (entry.issuedDate) return `Issued ${formatMonth(entry.issuedDate)}`;
  return "Not earned yet";
}

function CertDetails({ entry }: { entry: CertificationEntry }) {
  return (
    <>
      <div className="flex items-center gap-4">
        <CertLogo entry={entry} className="h-20 w-20" />
        <div className="min-w-0">
          <p className="text-lg font-bold leading-tight">
            {entry.abbrev ?? entry.name}
          </p>
          {entry.abbrev && (
            <p className="text-base leading-snug text-muted-foreground">
              {fullName(entry)}
            </p>
          )}
        </div>
      </div>
      {entry.summary && (
        <p className="mt-4 text-base leading-relaxed">{entry.summary}</p>
      )}
      <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 border-t border-border pt-4 mt-4 text-base">
        <dt className="text-muted-foreground">Issuer</dt>
        <dd>{entry.issuer}</dd>
        <dt className="text-muted-foreground">Issued</dt>
        <dd>
          {entry.issuedDate ? formatMonth(entry.issuedDate) : "Not earned yet"}
        </dd>
        {entry.expiresDate && (
          <>
            <dt className="text-muted-foreground">Valid until</dt>
            <dd>{formatMonth(entry.expiresDate)}</dd>
          </>
        )}
      </dl>
      {entry.url && (
        <a
          href={entry.url}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={-1}
          className="mt-4 inline-block text-sm font-medium text-primary underline-offset-4 hover:underline"
        >
          {entry.draft
            ? "Get certified"
            : entry.url.includes("credly.com")
              ? "Verify credential"
              : "Learn more"}{" "}
          ↗
        </a>
      )}
    </>
  );
}

function CertBadge({ entry }: { entry: CertificationEntry }) {
  const label = entry.draft ? `${entry.name}, not earned yet` : entry.name;
  const triggerClass =
    "cert-trigger group block rounded-md focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2";
  const badge = (
    <CertLogo
      entry={entry}
      className={cn(
        entry.featured ? "h-[72px] w-[72px]" : "h-12 w-12",
        entry.draft &&
          "opacity-(--cert-draft-opacity) grayscale group-hover:opacity-100 group-hover:grayscale-0 group-focus-visible:opacity-100 group-focus-visible:grayscale-0",
        "transition duration-200 ease-out group-hover:scale-125 group-hover:drop-shadow-lg group-focus-visible:scale-125 motion-reduce:transition-none motion-reduce:group-hover:scale-100",
      )}
    />
  );
  return (
    <HoverCard openDelay={100} closeDelay={150}>
      <HoverCardTrigger asChild>
        {entry.url ? (
          <a
            href={entry.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${label} (opens in new tab)`}
            data-upcoming={entry.draft || undefined}
            className={triggerClass}
          >
            {badge}
          </a>
        ) : (
          <button
            type="button"
            aria-label={label}
            data-upcoming={entry.draft || undefined}
            className={triggerClass}
          >
            {badge}
          </button>
        )}
      </HoverCardTrigger>
      <HoverCardContent
        side="top"
        sideOffset={8}
        collisionPadding={16}
        className="block w-96 max-w-[calc(100vw-2rem)] rounded-2xl border border-border bg-card p-5 text-card-foreground text-left shadow-xl"
      >
        <CertDetails entry={entry} />
      </HoverCardContent>
    </HoverCard>
  );
}

function CategoryStrip({
  certifications,
}: {
  certifications: CertificationEntry[];
}) {
  const groups = Map.groupBy(certifications, (c) => c.category ?? "");
  return (
    <WrapRow className="flex flex-wrap justify-center gap-y-5">
      {[...groups].map(([category, entries]) => (
        <div
          key={category}
          data-upcoming={entries.every((entry) => entry.draft) || undefined}
          className="flex flex-col items-center gap-1.5 border-l border-border px-3.5 first:border-l-transparent data-line-start:border-l-transparent"
        >
          <div className="flex flex-1 items-center gap-2">
            {entries.map((entry) => (
              <CertBadge key={entry.name} entry={entry} />
            ))}
          </div>
          {category && (
            <h3 className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
              {category}
            </h3>
          )}
        </div>
      ))}
    </WrapRow>
  );
}

function PrintCertList({
  certifications,
}: {
  certifications: CertificationEntry[];
}) {
  return (
    <ul
      data-slot="card"
      data-print-main
      className="hidden grid-cols-3 gap-x-4 rounded-2xl px-6 text-base print:grid"
    >
      {certifications.map((entry) => (
        <li key={entry.name}>
          <a
            href={entry.url}
            className="flex items-center gap-2 text-inherit no-underline"
          >
            <CertLogo entry={entry} className="h-[26px] w-[26px]" />
            <div className="leading-tight">
              <div>
                <strong>{entry.abbrev ?? entry.name}</strong>{" "}
                <span className="text-muted-foreground">
                  · {validity(entry)}
                </span>
              </div>
              {entry.abbrev && (
                <div className="text-[0.9em] text-muted-foreground">
                  {fullName(entry)}
                </div>
              )}
            </div>
          </a>
        </li>
      ))}
    </ul>
  );
}

function PrintGoals({
  certifications,
}: {
  certifications: CertificationEntry[];
}) {
  const groups = Map.groupBy(certifications, (c) => c.category ?? "");
  return (
    <div
      data-slot="card"
      data-goals-list
      className="hidden flex-wrap gap-1 rounded-2xl px-3 text-base"
    >
      {[...groups].map(([category, entries]) => (
        <div
          key={category}
          className="flex flex-col gap-1 rounded-lg bg-muted px-1.5 py-1.5"
        >
          <span className="text-[0.7rem] font-medium uppercase tracking-wider text-muted-foreground">
            {category}
          </span>
          <div className="flex flex-wrap gap-x-2 gap-y-1 text-[0.9em]">
            {entries.map((entry) => (
              <a
                key={entry.name}
                href={entry.url}
                className={cn(
                  "inline-flex items-center gap-1 no-underline",
                  entry.draft ? "text-muted-foreground" : "text-inherit",
                )}
              >
                <CertLogo
                  entry={entry}
                  className={cn(
                    "h-[18px] w-[18px]",
                    entry.draft && "grayscale",
                  )}
                />
                <span className={entry.draft ? undefined : "font-bold"}>
                  {entry.abbrev ?? entry.name}
                </span>
              </a>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export function CertificationsSection({
  certifications,
}: CertificationsSectionProps) {
  if (certifications.length === 0) return null;

  const [primary = [], ...others] = Map.groupBy(
    certifications,
    (c) => c.issuer,
  ).values();
  const secondary = others.flat();
  const upcoming = certifications.filter((c) => c.draft).length;

  return (
    <section
      id="certifications"
      data-hide-upcoming={upcoming > 0 || undefined}
      className="scroll-mt-8"
    >
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="text-2xl font-semibold leading-[1.2] text-foreground">
          Certifications
        </h2>
        {upcoming > 0 && <UpcomingCertsToggle count={upcoming} />}
      </div>
      <PrintCertList certifications={certifications.filter((c) => !c.draft)} />
      {upcoming > 0 && <PrintGoals certifications={certifications} />}
      <div className="flex flex-col gap-5 print:hidden">
        <CategoryStrip certifications={primary} />
        {secondary.length > 0 && (
          <div
            data-upcoming={secondary.every((c) => c.draft) || undefined}
            className="border-t border-border pt-5"
          >
            <CategoryStrip certifications={secondary} />
          </div>
        )}
      </div>
    </section>
  );
}
