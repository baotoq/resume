import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

interface SkillsSectionProps {
  skills: Record<string, string>;
}

function splitSkills(list: string) {
  return list
    .split(",")
    .map((skill) => skill.trim())
    .filter(Boolean);
}

export function SkillsSection({ skills }: SkillsSectionProps) {
  const categories = Object.entries(skills);
  if (categories.length === 0) return null;

  return (
    <section>
      <h2 className="text-2xl font-semibold leading-[1.2] text-foreground mb-6">
        Skills
      </h2>
      <Card>
        <CardContent>
          <dl className="flex flex-col gap-4 print:gap-2">
            {categories.map(([category, list]) => (
              <div
                key={category}
                className="flex flex-col gap-2 sm:flex-row sm:gap-4"
              >
                <dt className="text-sm font-semibold text-foreground sm:w-44 sm:shrink-0 sm:pt-0.5">
                  {category}
                </dt>
                <dd className="hidden print:block text-base">{list}</dd>
                <dd className="flex flex-wrap gap-1.5 print:hidden">
                  {splitSkills(list).map((skill) => (
                    <Badge
                      key={skill}
                      variant="outline"
                      className="border-transparent bg-(--color-accent-start)/10 px-2.5 py-1 text-[13px] font-medium text-(--color-accent-strong-start) print:py-0.5"
                    >
                      {skill}
                    </Badge>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>
    </section>
  );
}
