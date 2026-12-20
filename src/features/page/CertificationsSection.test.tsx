import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { loadResume } from "@/lib/resume";
import { CertificationsSection } from "./CertificationsSection";

const { certifications = [] } = loadResume().resume;

describe("CertificationsSection (data contract)", () => {
  it("renders nothing when there are no certifications", () => {
    const { container } = render(<CertificationsSection certifications={[]} />);
    expect(container.firstChild).toBeNull();
  });

  it("renders each certification as a badge named after the certification", () => {
    render(<CertificationsSection certifications={certifications} />);
    for (const cert of certifications) {
      const name = cert.url ? `${cert.name} (opens in new tab)` : cert.name;
      expect(
        screen.getByRole(cert.url ? "link" : "button", { name }),
      ).toBeInTheDocument();
    }
  });

  it("labels the expiry date as the validity end in the print list", () => {
    render(<CertificationsSection certifications={certifications} />);
    const expiring = certifications.filter((c) => c.expiresDate).length;
    expect(
      screen
        .getAllByRole("listitem")
        .filter((li) => li.textContent?.includes("Valid until ")),
    ).toHaveLength(expiring);
  });

  it("links certifications that have a url securely in a new tab", () => {
    render(<CertificationsSection certifications={certifications} />);
    for (const cert of certifications) {
      if (!cert.url) continue;
      const link = screen.getByRole("link", {
        name: `${cert.name} (opens in new tab)`,
      });
      expect(link).toHaveAttribute("href", cert.url);
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
  });
});
