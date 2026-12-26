import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { LogoImage } from "@/components/company-logos/LogoImage";
import { TechStackIcons } from "@/components/techstack-icons/TechStackIcons";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { computeDuration, formatDateRange, isOngoing } from "@/lib/dates";
import type { ExperienceEntry } from "@/lib/resume-schema";
import { DiagramsButton } from "./components/DiagramsButton";
import { ExperienceImageGallery } from "./components/ExperienceImageGallery";
import { HighlightedBullet } from "./components/HighlightedBullet";

function CollapsibleDetails({
  collapsed,
  showLabel = "Show highlights",
  hideLabel = "Hide highlights",
  children,
}: {
  collapsed?: boolean;
  showLabel?: string;
  hideLabel?: string;
  children: ReactNode;
}) {
  if (!collapsed) return children;
  return (
    <details className="group">
      <summary
        data-pdf-hidden
        className="flex w-full cursor-pointer list-none items-center justify-center gap-1.5 rounded-md border border-dashed border-(--color-accent-start)/50 bg-(--color-accent-start)/5 px-3 py-2 text-sm font-semibold text-(--color-accent-strong-start) transition-colors motion-reduce:transition-none hover:border-(--color-accent-start) hover:bg-(--color-accent-start)/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent-start) [&::-webkit-details-marker]:hidden"
      >
        <span className="group-open:hidden">{showLabel}</span>
        <span className="hidden group-open:inline">{hideLabel}</span>
        <ChevronDown
          className="size-4 transition-transform motion-reduce:transition-none group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>
      <div className="flex flex-col gap-2 pt-2">{children}</div>
    </details>
  );
}

interface WorkExperienceProps {
  experience: ExperienceEntry[];
}

export function WorkExperience({ experience }: WorkExperienceProps) {
  return (
    <section>
      <h2 className="text-2xl font-semibold leading-[1.2] text-foreground mb-6">
        Work Experience
      </h2>

      {/* Rail wrapper — relative context for line + dots */}
      <div
        data-timeline-wrap
        className="relative pl-5 sm:pl-7 flex flex-col gap-6"
      >
        {/* Single continuous timeline line — starts at first dot centre, ends at last card bottom */}
        <div
          data-timeline
          className="absolute left-0.75 sm:left-1.75 top-7 bottom-0 w-0.5"
          style={{
            background:
              "linear-gradient(180deg, var(--color-accent-start) 0%, var(--color-accent-end) 15%, var(--border) 40%)",
          }}
          aria-hidden="true"
        />

        {experience.map((entry) => {
          const isCurrent = isOngoing(entry.endDate);

          return (
            <div
              key={`${entry.company}-${entry.startDate}`}
              className="relative"
            >
              {/* Timeline dot — z-10 so it sits above the continuous line */}
              <div
                data-timeline
                className={`absolute z-10 -left-5.5 sm:-left-6.5 top-5.5 w-3 h-3 rounded-full ${
                  isCurrent
                    ? "accent-gradient-bg animate-pulse-ring"
                    : "border-2 border-border bg-background"
                }`}
                aria-hidden="true"
              />

              {/* Card */}
              <article>
                <Card className="transition-transform duration-200 ease-out motion-reduce:transition-none motion-reduce:transform-none hover:scale-[1.01]">
                  <CardContent>
                    <div className="flex flex-col gap-2">
                      <div className="flex items-start gap-3">
                        <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
                          <div className="min-w-0">
                            <h3 className="font-bold text-primary text-lg">
                              <span className="hidden print:inline">
                                {entry.company}
                              </span>
                              <span className="company-logo">
                                <LogoImage
                                  company={entry.company}
                                  link={entry.link}
                                  logoUrl={entry.logo_url}
                                />
                              </span>
                            </h3>
                            <p className="text-lg font-bold text-foreground text-balance">
                              {entry.role}
                            </p>
                          </div>
                          <div className="flex flex-wrap items-center justify-between gap-1 sm:shrink-0 sm:flex-col sm:items-end">
                            <span className="text-sm font-extrabold text-muted-foreground tabular">
                              {formatDateRange(entry.startDate, entry.endDate)}
                            </span>
                            <div className="flex items-center gap-1.5 print:hidden">
                              {isCurrent && (
                                <Badge variant="accent">Current</Badge>
                              )}
                              <span className="text-sm text-muted-foreground tabular">
                                {computeDuration(
                                  entry.startDate,
                                  entry.endDate,
                                )}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                      {entry.description && (
                        <div className="flex items-start gap-2.5 text-sm text-foreground/80 leading-relaxed">
                          <svg
                            className="w-4 h-4 text-zinc-400 print:hidden mt-[3px] shrink-0"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            aria-hidden="true"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                          </svg>
                          <p>
                            <HighlightedBullet>
                              {entry.description}
                            </HighlightedBullet>
                          </p>
                        </div>
                      )}
                      <CollapsibleDetails collapsed={entry.collapsed}>
                        <ul className="flex flex-col gap-2">
                          {entry.bullets.map((bullet) => (
                            <li
                              key={bullet}
                              className="text-base leading-relaxed text-foreground text-pretty pl-4 relative before:content-[''] before:absolute before:left-0 before:top-2.5 before:h-1.5 before:w-1.5 before:rounded-full before:bg-border"
                            >
                              <HighlightedBullet>{bullet}</HighlightedBullet>
                            </li>
                          ))}
                        </ul>
                        {entry.diagrams && (
                          <DiagramsButton {...entry.diagrams} />
                        )}
                        {entry.images?.length ? (
                          <CollapsibleDetails
                            collapsed
                            showLabel={`Show screenshots (${entry.images.length})`}
                            hideLabel="Hide screenshots"
                          >
                            <ExperienceImageGallery images={entry.images} />
                          </CollapsibleDetails>
                        ) : null}
                      </CollapsibleDetails>
                      <TechStackIcons
                        className="pt-2 justify-center print:justify-start print:pt-0 print:[zoom:0.5]"
                        stack={entry.tech_stack}
                      />
                      {entry.tech_stack?.length ? (
                        <p className="hidden print:block print:-mt-1.5 text-xs text-muted-foreground">
                          <strong>Technologies: </strong>
                          {entry.tech_stack.join(" · ")}
                        </p>
                      ) : null}
                    </div>
                  </CardContent>
                </Card>
              </article>
            </div>
          );
        })}
      </div>
    </section>
  );
}
