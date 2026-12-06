import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { cache } from "react";
import { type ResumeData, ResumeSchema } from "@/lib/resume-schema";

export interface Contact {
  email: string;
  phone: string;
}

export interface LoadedResume {
  resume: ResumeData;
  contact: Contact;
}

export function parseResumeString(raw: string): ResumeData {
  const { data } = matter(raw);
  const result = ResumeSchema.safeParse(data);
  if (!result.success) {
    const issues = result.error.issues
      .map((i) =>
        i.path.length ? `${i.path.join(".")}: ${i.message}` : i.message,
      )
      .join("\n");
    throw new Error(`Invalid resume frontmatter:\n${issues}`);
  }
  return result.data;
}

export const loadResume = cache((): LoadedResume => {
  const raw = fs.readFileSync(
    path.join(process.cwd(), "src/data/resume.md"),
    "utf-8",
  );
  return {
    resume: parseResumeString(raw),
    contact: {
      email: process.env.EMAIL ?? "",
      phone: process.env.PHONE ?? "",
    },
  };
});

export function toPersonSchema(resume: ResumeData, contact: Contact) {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: resume.name,
    jobTitle: resume.title,
    description: resume.bio,
    ...(contact.email ? { email: contact.email } : {}),
    sameAs: [resume.github, resume.linkedin].filter(Boolean),
  };
}
