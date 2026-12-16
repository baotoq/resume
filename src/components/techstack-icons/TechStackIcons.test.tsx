import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { loadResume } from "@/lib/resume";
import { TechStackIcons } from "./TechStackIcons";

describe("TechStackIcons", () => {
  it("returns null when stack is undefined", () => {
    const { container } = render(<TechStackIcons />);
    expect(container.firstChild).toBeNull();
  });

  it("returns null when stack is empty array", () => {
    const { container } = render(<TechStackIcons stack={[]} />);
    expect(container.firstChild).toBeNull();
  });

  it("renders an SVG icon for a known tech (exact lowercase)", () => {
    const { container } = render(<TechStackIcons stack={["react"]} />);
    expect(container.querySelector("svg")).not.toBeNull();
  });

  it("renders the Claude Code logo with an accessible name", () => {
    render(<TechStackIcons stack={["Claude"]} />);
    expect(
      screen.getByRole("img", { name: "Claude Code" }),
    ).toBeInTheDocument();
  });

  it("normalizes whitespace and case for the lookup (React, REACT, ' react ')", () => {
    for (const input of ["React", "REACT", " react "]) {
      const { container } = render(<TechStackIcons stack={[input]} />);
      expect(
        container.querySelector("svg"),
        `expected SVG for input ${JSON.stringify(input)}`,
      ).not.toBeNull();
    }
  });

  it("renders a Badge with the ORIGINAL text when tech is unknown", () => {
    const { container } = render(<TechStackIcons stack={["UnknownTech"]} />);
    expect(screen.getByText("UnknownTech")).toBeInTheDocument();
    expect(container.querySelector("svg")).toBeNull();
  });
});

describe("TechStackIcons (resume data contract)", () => {
  it("renders an icon, not a text badge, for every tech_stack value in resume.md", () => {
    // Arrange
    const stack = [
      ...new Set(
        loadResume().resume.experience.flatMap((e) => e.tech_stack ?? []),
      ),
    ];

    // Act
    const { container } = render(<TechStackIcons stack={stack} />);

    // Assert
    const unresolved = Array.from(
      container.querySelectorAll('[data-slot="badge"]'),
      (badge) => badge.textContent,
    );
    expect(unresolved, "add these to TECH_ICON_MAP").toEqual([]);
  });
});
