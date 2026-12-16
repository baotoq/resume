import { AnimateIn } from "@/components/animation/AnimateIn";
import { CertificationsSection } from "@/features/page/CertificationsSection";
import { GitHubStats } from "@/features/page/components/GitHubStats";
import { EducationSection } from "@/features/page/EducationSection";
import { Header } from "@/features/page/Header";
import { SkillsSection } from "@/features/page/SkillsSection";
import { WorkExperience } from "@/features/page/WorkExperience";
import { loadResume, toPersonSchema } from "@/lib/resume";

export const dynamic = "force-static";

export default function Page() {
  const { resume, contact } = loadResume();
  const personSchema = toPersonSchema(resume, contact);

  return (
    <main
      id="main"
      className="page-grain min-h-screen bg-background py-5 px-3 sm:py-12 sm:px-8"
    >
      <a
        href="#main"
        className="skip-link sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-foreground focus:px-3 focus:py-2 focus:text-sm focus:text-background focus:outline focus:outline-2 focus:outline-primary"
      >
        Skip to main content
      </a>
      <script
        type="application/ld+json"
        // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON.stringify output is injection-safe for ld+json
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }}
      />
      <div className="relative z-10 mx-auto max-w-3xl flex flex-col gap-8">
        <AnimateIn delay={0}>
          <Header resume={resume} email={contact.email} phone={contact.phone} />
        </AnimateIn>
        <AnimateIn delay={0.1}>
          <WorkExperience experience={resume.experience} />
        </AnimateIn>
        <AnimateIn delay={0.2}>
          <CertificationsSection certifications={resume.certifications ?? []} />
        </AnimateIn>
        <AnimateIn delay={0.3}>
          <EducationSection education={resume.education ?? []} />
        </AnimateIn>
        <AnimateIn delay={0.4}>
          <SkillsSection skills={resume.skills} />
        </AnimateIn>
        {(process.env.VERCEL || process.env.LOCAL_GITHUB_STATS === "1") && (
          <div data-pdf-hidden>
            <AnimateIn delay={0.5}>
              <GitHubStats github={resume.github} />
            </AnimateIn>
          </div>
        )}
      </div>
    </main>
  );
}
