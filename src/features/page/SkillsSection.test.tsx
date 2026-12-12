import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { loadResume } from "@/lib/resume";
import { SkillsSection } from "./SkillsSection";

const { skills } = loadResume().resume;

describe("SkillsSection", () => {
  it("renders nothing when there are no skills", () => {
    // Arrange & Act
    const { container } = render(<SkillsSection skills={{}} />);

    // Assert
    expect(container.firstChild).toBeNull();
  });

  it("renders each category and every skill in it as text", () => {
    // Arrange & Act
    render(<SkillsSection skills={skills} />);

    // Assert
    for (const [category, list] of Object.entries(skills)) {
      expect(screen.getByText(category)).toBeInTheDocument();
      for (const skill of list.split(",").map((s) => s.trim())) {
        expect(screen.getByText(skill)).toBeInTheDocument();
      }
    }
  });
});
