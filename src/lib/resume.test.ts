import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { loadResume, parseResumeString, toPersonSchema } from "./resume";
import type { ResumeData } from "./resume-schema";

describe("loadResume — real resume.md schema guard", () => {
  const { resume } = loadResume();

  it("has required top-level string fields", () => {
    expect(typeof resume.name).toBe("string");
    expect(resume.name.length).toBeGreaterThan(0);
    expect(typeof resume.title).toBe("string");
    expect(typeof resume.github).toBe("string");
    expect(typeof resume.linkedin).toBe("string");
    expect(typeof resume.website).toBe("string");
    expect(resume.website).toMatch(/^https?:\/\//);
  });

  it("has a non-empty experience array", () => {
    expect(Array.isArray(resume.experience)).toBe(true);
    expect(resume.experience.length).toBeGreaterThan(0);
  });

  it("every experience entry has the required fields", () => {
    for (const [i, entry] of resume.experience.entries()) {
      expect(typeof entry.company, `experience[${i}].company`).toBe("string");
      expect(typeof entry.role, `experience[${i}].role`).toBe("string");
      expect(entry.startDate, `experience[${i}].startDate`).toMatch(
        /^\d{4}-\d{2}$/,
      );
      expect(
        entry.endDate === null || /^\d{4}-\d{2}$/.test(entry.endDate),
        `experience[${i}].endDate`,
      ).toBe(true);
      expect(Array.isArray(entry.bullets), `experience[${i}].bullets`).toBe(
        true,
      );
      expect(typeof entry.logo_url, `experience[${i}].logo_url`).toBe("string");
      expect(typeof entry.link, `experience[${i}].link`).toBe("string");
    }
  });

  it("every local logo_url points to a file in public/", () => {
    // Arrange
    const logoUrls = [
      ...resume.experience,
      ...(resume.education ?? []),
      ...(resume.certifications ?? []),
    ]
      .map((entry) => entry.logo_url)
      .filter((url): url is string => url?.startsWith("/") ?? false);

    // Act
    const missing = logoUrls.filter(
      (url) => !fs.existsSync(path.join(process.cwd(), "public", url)),
    );

    // Assert
    expect(logoUrls.length).toBeGreaterThan(0);
    expect(missing, "logo_url files missing from public/").toEqual([]);
  });

  it("skills is a Record<string, string>", () => {
    expect(typeof resume.skills).toBe("object");
    expect(resume.skills).not.toBeNull();
    for (const [key, value] of Object.entries(resume.skills)) {
      expect(typeof key).toBe("string");
      expect(typeof value).toBe("string");
    }
  });
});

describe("parseResumeString — fixtures", () => {
  const minimalValid = `---
name: Jane Doe
title: Engineer
github: https://github.com/jane
linkedin: https://linkedin.com/in/jane
experience: []
skills: {}
---
`;

  it("parses minimal valid frontmatter", () => {
    const data = parseResumeString(minimalValid);
    expect(data.name).toBe("Jane Doe");
    expect(data.experience).toEqual([]);
    expect(data.skills).toEqual({});
  });

  it("throws on malformed YAML", () => {
    const raw = `---
name: "unterminated
---
`;
    expect(() => parseResumeString(raw)).toThrow();
  });

  it("throws when frontmatter is absent", () => {
    expect(() => parseResumeString("no frontmatter here")).toThrow(
      /Invalid resume frontmatter/,
    );
  });

  it("throws with field path when startDate format is wrong", () => {
    const raw = `---
name: X
title: Y
github: g
linkedin: l
skills: {}
experience:
  - company: A
    role: B
    startDate: "Jan 2025"
    endDate: null
    logo_url: /l.svg
    link: https://a
    bullets: ["x"]
---
`;
    expect(() => parseResumeString(raw)).toThrow(/experience\.0\.startDate/);
  });

  it("throws when an unknown top-level key is present", () => {
    const raw = `---
name: X
title: Y
github: g
linkedin: l
experience: []
skills: {}
foo: bar
---
`;
    expect(() => parseResumeString(raw)).toThrow(/foo/);
  });
});

describe("loadResume — contact info", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("reads email and phone from the environment", () => {
    // Arrange
    vi.stubEnv("EMAIL", "jane@example.com");
    vi.stubEnv("PHONE", "0123456789");

    // Act
    const { contact } = loadResume();

    // Assert
    expect(contact).toEqual({ email: "jane@example.com", phone: "0123456789" });
  });

  it("uses empty strings when email and phone are not set", () => {
    // Arrange
    vi.stubEnv("EMAIL", undefined);
    vi.stubEnv("PHONE", undefined);

    // Act
    const { contact } = loadResume();

    // Assert
    expect(contact).toEqual({ email: "", phone: "" });
  });
});

describe("toPersonSchema", () => {
  const resume: ResumeData = {
    name: "Jane Doe",
    title: "Engineer",
    github: "https://github.com/jane",
    linkedin: "https://linkedin.com/in/jane",
    bio: "Builds things.",
    experience: [],
    skills: {},
  };

  it("builds a schema.org Person from the resume and contact info", () => {
    // Act
    const schema = toPersonSchema(resume, {
      email: "jane@example.com",
      phone: "0123456789",
    });

    // Assert
    expect(schema).toEqual({
      "@context": "https://schema.org",
      "@type": "Person",
      name: "Jane Doe",
      jobTitle: "Engineer",
      description: "Builds things.",
      email: "jane@example.com",
      sameAs: ["https://github.com/jane", "https://linkedin.com/in/jane"],
    });
  });

  it("leaves out email when it is empty", () => {
    // Act
    const schema = toPersonSchema(resume, { email: "", phone: "" });

    // Assert
    expect(schema).not.toHaveProperty("email");
  });
});
