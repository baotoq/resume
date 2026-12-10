/** biome-ignore-all lint/performance/noImgElement: external cert badge urls (e.g. credly.com) */

import { Card, CardContent } from "@/components/ui/card";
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
    return (
      <img
        src={entry.logo_url}
        alt={entry.issuer}
        loading="lazy"
        className={cn("shrink-0 rounded-md object-contain", className)}
      />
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

function CertLink({
  entry,
  children,
}: {
  entry: CertificationEntry;
  children: React.ReactNode;
}) {
  if (!entry.url) return <div className="h-full">{children}</div>;
  return (
    <a
      href={entry.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${entry.name} (opens in new tab)`}
      className="block h-full rounded-2xl focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
    >
      {children}
    </a>
  );
}

function FeaturedCert({ entry }: { entry: CertificationEntry }) {
  return (
    <CertLink entry={entry}>
      <Card className="transition-transform hover:scale-[1.01] py-4">
        <CardContent className="px-5 flex items-center gap-5">
          <CertLogo entry={entry} className="h-24 w-24" />
          <div className="min-w-0 flex flex-col gap-1">
            <h3 className="text-lg font-semibold text-foreground leading-snug">
              {entry.name}
            </h3>
            {entry.summary && (
              <p className="text-sm text-foreground/90 text-pretty">
                {entry.summary}
              </p>
            )}
            <p className="text-xs text-muted-foreground">{validity(entry)}</p>
          </div>
        </CardContent>
      </Card>
    </CertLink>
  );
}

function CompactCert({ entry }: { entry: CertificationEntry }) {
  return (
    <CertLink entry={entry}>
      <Card className="h-full transition-transform hover:scale-[1.02] py-3">
        <CardContent className="px-3 flex items-center gap-3">
          <CertLogo entry={entry} className="h-14 w-14" />
          <div className="min-w-0 flex flex-col gap-0.5">
            <h3 className="text-base font-bold text-foreground leading-none">
              {entry.abbrev ?? entry.name}
            </h3>
            {entry.abbrev && (
              <p className="text-[11px] text-foreground/90 leading-snug text-balance">
                {fullName(entry)}
              </p>
            )}
            <p className="text-[11px] text-muted-foreground">
              {validity(entry)}
            </p>
          </div>
        </CardContent>
      </Card>
    </CertLink>
  );
}

export function CertificationsSection({
  certifications,
}: CertificationsSectionProps) {
  if (certifications.length === 0) return null;

  const featured = certifications.filter((c) => c.featured);
  const others = certifications.filter((c) => !c.featured);
  const keyOf = (c: CertificationEntry) =>
    `${c.name}-${c.issuer}-${c.issuedDate}`;

  return (
    <section id="certifications" className="scroll-mt-8">
      <h2 className="text-2xl font-semibold leading-[1.2] text-foreground mb-6">
        Certifications
      </h2>
      <div className="flex flex-col gap-3">
        {featured.map((entry) => (
          <FeaturedCert key={keyOf(entry)} entry={entry} />
        ))}
        {others.length > 0 && (
          <div className="grid gap-3 grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
            {others.map((entry) => (
              <CompactCert key={keyOf(entry)} entry={entry} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
