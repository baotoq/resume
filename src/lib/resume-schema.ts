import { z } from "zod";

const yearMonth = z.string().regex(/^\d{4}-\d{2}$/, "expected YYYY-MM");

export const ExperienceDiagramsSchema = z
  .object({
    label: z.string().min(1),
    images: z
      .array(
        z.object({ src: z.string().min(1), alt: z.string().min(1) }).strict(),
      )
      .min(1),
  })
  .strict();

export const ExperienceEntrySchema = z
  .object({
    company: z.string().min(1),
    role: z.string().min(1),
    startDate: yearMonth,
    endDate: yearMonth.nullable(),
    description: z.string().optional(),
    bullets: z.array(z.string().min(1)).min(1),
    logo_url: z.string().min(1),
    link: z.string().min(1),
    tech_stack: z.array(z.string()).optional(),
    images: z.array(z.string().min(1)).optional(),
    diagrams: ExperienceDiagramsSchema.optional(),
    collapsed: z.boolean().optional(),
  })
  .strict();

export const EducationEntrySchema = z
  .object({
    degree: z.string().min(1),
    institution: z.string().min(1),
    startDate: yearMonth,
    endDate: yearMonth.nullable(),
    details: z.string().optional(),
    logo_url: z.string().optional(),
    logo_url_light: z.string().optional(),
    link: z.string().optional(),
  })
  .strict();

export const CertificationEntrySchema = z
  .object({
    name: z.string().min(1),
    abbrev: z.string().max(6).optional(),
    issuer: z.string().min(1),
    issuedDate: yearMonth.optional(),
    expiresDate: yearMonth.optional(),
    logo_url: z.string().optional(),
    logo_url_light: z.string().optional(),
    url: z.string().optional(),
    featured: z.boolean().optional(),
    category: z.string().optional(),
    draft: z.boolean().optional(),
    summary: z.string().optional(),
  })
  .strict()
  .refine((c) => c.draft || c.issuedDate, {
    message: "issuedDate is required unless the certification is a draft",
    path: ["issuedDate"],
  });

export const ResumeSchema = z
  .object({
    name: z.string().min(1),
    title: z.string().min(1),
    github: z.string().min(1),
    linkedin: z.string().min(1),
    website: z.string().min(1).optional(),
    experience: z.array(ExperienceEntrySchema),
    skills: z.record(z.string(), z.string()),
    bio: z.string().optional(),
    education: z.array(EducationEntrySchema).optional(),
    certifications: z.array(CertificationEntrySchema).optional(),
  })
  .strict();

export type ResumeData = z.infer<typeof ResumeSchema>;
export type ExperienceDiagrams = z.infer<typeof ExperienceDiagramsSchema>;
export type ExperienceEntry = z.infer<typeof ExperienceEntrySchema>;
export type EducationEntry = z.infer<typeof EducationEntrySchema>;
export type CertificationEntry = z.infer<typeof CertificationEntrySchema>;
