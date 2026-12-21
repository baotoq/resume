import { Card, CardContent } from "@/components/ui/card";
import type { ResumeData } from "@/lib/resume-schema";
import { ContactPillsRow } from "./components/ContactPillsRow";
import { HighlightedBullet } from "./components/HighlightedBullet";
import { ThemePicker } from "./components/ThemePicker";

interface HeaderProps {
  resume: ResumeData;
  email: string;
  phone: string;
}

export function Header({ resume, email, phone }: HeaderProps) {
  return (
    <header>
      <Card className="transition-transform duration-200 ease-out motion-reduce:transition-none motion-reduce:transform-none hover:scale-[1.01] relative overflow-hidden">
        <div className="accent-glow" aria-hidden="true" />
        <div className="accent-glow-bottom" aria-hidden="true" />
        <CardContent className="relative flex flex-col gap-4">
          <ThemePicker />
          <div className="flex flex-col gap-2 sm:pr-64 print:pr-0">
            <h1 className="accent-gradient-text text-3xl font-semibold text-balance">
              {resume.name}
            </h1>
            <p className="text-lg font-semibold text-foreground text-balance">
              {resume.title}
            </p>
          </div>
          <div className="hidden print:flex flex-wrap gap-x-4 text-sm">
            {email && <span>{email}</span>}
            {phone && <span>{phone}</span>}
            {resume.website && <a href={resume.website}>{resume.website}</a>}
            <a href={resume.github}>{resume.github}</a>
            <a href={resume.linkedin}>{resume.linkedin}</a>
          </div>
          <ContactPillsRow
            email={email}
            phone={phone}
            github={resume.github}
            linkedin={resume.linkedin}
          />
          {resume.bio && (
            <p className="text-base leading-relaxed text-pretty">
              <HighlightedBullet>{resume.bio}</HighlightedBullet>
            </p>
          )}
        </CardContent>
      </Card>
    </header>
  );
}
