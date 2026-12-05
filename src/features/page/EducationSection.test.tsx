import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { parseResumeFile } from "@/lib/parse-resume";
import type { EducationEntry } from "@/lib/resume-schema";
import { EducationSection } from "./EducationSection";

const { education = [] } = parseResumeFile();

describe("EducationSection (data contract)", () => {
  it("renders nothing when there are no entries", () => {
    const { container } = render(<EducationSection education={[]} />);
    expect(container.firstChild).toBeNull();
  });

  it("renders each entry's institution and degree", () => {
    render(<EducationSection education={education} />);
    for (const entry of education) {
      expect(screen.getByText(entry.institution)).toBeInTheDocument();
      expect(screen.getByText(entry.degree)).toBeInTheDocument();
    }
  });
});

describe("EducationSection (year range)", () => {
  it("renders closed and ongoing entries as year ranges", () => {
    // Arrange
    const entries: EducationEntry[] = [
      {
        degree: "BSc Computer Science",
        institution: "Closed University",
        startDate: "2015-09",
        endDate: "2019-06",
      },
      {
        degree: "MSc Software Engineering",
        institution: "Ongoing University",
        startDate: "2020-09",
        endDate: null,
      },
    ];

    // Act
    render(<EducationSection education={entries} />);

    // Assert
    expect(screen.getByText("2015 – 2019")).toBeInTheDocument();
    expect(screen.getByText("2020 – Present")).toBeInTheDocument();
  });
});
