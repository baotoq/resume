/** biome-ignore-all lint/performance/noImgElement: cert badges are small static images, logo_url may also be external */

import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card";
import { formatMonth } from "@/lib/dates";
import type { CertificationEntry } from "@/lib/resume-schema";
import { cn } from "@/lib/utils";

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
          className={cn("cert-logo-light", imgClass)}
        />
        <img
          src={entry.logo_url}
          alt=""
          loading="lazy"
          className={cn("cert-logo-dark", imgClass)}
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
  return entry.expiresDate
    ? `Valid until ${formatMonth(entry.expiresDate)}`
    : `Issued ${formatMonth(entry.issuedDate)}`;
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
        <dd>{formatMonth(entry.issuedDate)}</dd>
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
          {entry.url.includes("credly.com")
            ? "Verify credential"
            : "Learn more"}{" "}
          ↗
        </a>
      )}
    </>
  );
}

function CertBadge({ entry }: { entry: CertificationEntry }) {
  const triggerClass =
    "group block rounded-md focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2";
  const badge = (
    <CertLogo
      entry={entry}
      className={cn(
        entry.featured ? "relative top-[3px] h-[76px] w-[76px]" : "h-16 w-16",
        "transition duration-200 ease-out group-hover:-translate-y-2 group-hover:scale-110 group-hover:drop-shadow-lg group-focus-visible:-translate-y-2 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0",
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
            aria-label={`${entry.name} (opens in new tab)`}
            className={triggerClass}
          >
            {badge}
          </a>
        ) : (
          <button
            type="button"
            aria-label={entry.name}
            className={triggerClass}
          >
            {badge}
          </button>
        )}
      </HoverCardTrigger>
      <HoverCardContent
        side="bottom"
        sideOffset={8}
        collisionPadding={16}
        className="block w-96 max-w-[calc(100vw-2rem)] rounded-2xl border border-border bg-card p-5 text-card-foreground text-left shadow-xl"
      >
        <CertDetails entry={entry} />
      </HoverCardContent>
    </HoverCard>
  );
}

export function CertificationsSection({
  certifications,
}: CertificationsSectionProps) {
  if (certifications.length === 0) return null;

  const ordered = [
    ...certifications.filter((c) => c.featured),
    ...certifications.filter((c) => !c.featured),
  ];

  return (
    <section id="certifications" className="scroll-mt-8">
      <h2 className="text-2xl font-semibold leading-[1.2] text-foreground mb-4">
        Certifications
      </h2>
      <ul className="hidden print:block text-base space-y-1.5">
        {ordered.map((entry) => (
          <li key={entry.name}>
            <strong>{entry.name}</strong> — {entry.issuer} · {validity(entry)}
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center justify-center gap-3 print:hidden">
        {ordered.map((entry) => (
          <CertBadge
            key={`${entry.name}-${entry.issuer}-${entry.issuedDate}`}
            entry={entry}
          />
        ))}
      </div>
    </section>
  );
}
