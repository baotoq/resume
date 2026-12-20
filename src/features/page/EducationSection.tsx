import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import { formatDateRange } from "@/lib/dates";
import type { EducationEntry } from "@/lib/resume-schema";
import { cn } from "@/lib/utils";

interface EducationSectionProps {
  education: EducationEntry[];
}

export function EducationSection({ education }: EducationSectionProps) {
  if (education.length === 0) return null;

  return (
    <section>
      <h2 className="text-2xl font-semibold leading-[1.2] text-foreground mb-6">
        Education
      </h2>
      <div className="flex flex-col gap-6">
        {education.map((entry) => (
          <article key={`${entry.institution}-${entry.degree}`}>
            <Card className="transition-transform duration-200 ease-out motion-reduce:transition-none motion-reduce:transform-none hover:scale-[1.01]">
              <CardContent>
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-3">
                    {entry.logo_url && (
                      <div className="shrink-0 print:hidden">
                        {entry.logo_url_light && (
                          <Image
                            src={entry.logo_url_light}
                            alt={entry.institution}
                            width={80}
                            height={80}
                            className="logo-light rounded-md size-11 sm:size-[60px] object-contain"
                          />
                        )}
                        <Image
                          src={entry.logo_url}
                          alt={entry.logo_url_light ? "" : entry.institution}
                          width={80}
                          height={80}
                          className={cn(
                            entry.logo_url_light && "logo-dark",
                            "rounded-md size-11 sm:size-[60px] object-contain",
                          )}
                        />
                      </div>
                    )}
                    <div className="flex flex-1 flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3 min-w-0">
                      <div className="min-w-0">
                        <h3 className="font-bold text-primary text-lg text-balance">
                          {entry.institution}
                        </h3>
                        <p className="text-lg font-bold text-foreground text-balance">
                          {entry.degree}
                        </p>
                      </div>
                      <div className="flex flex-col sm:items-end gap-1 shrink-0">
                        <span className="text-sm font-extrabold text-muted-foreground tabular">
                          {formatDateRange(entry.startDate, entry.endDate, {
                            precision: "year",
                          })}
                        </span>
                      </div>
                    </div>
                  </div>
                  {entry.details && (
                    <p className="mt-1 text-base leading-relaxed text-foreground text-pretty">
                      {entry.details}
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>
          </article>
        ))}
      </div>
    </section>
  );
}
