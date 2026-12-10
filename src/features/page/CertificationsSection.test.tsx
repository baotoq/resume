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

  it("renders featured certifications by full name and the rest by abbreviation, without the issuer text", () => {
    render(<CertificationsSection certifications={certifications} />);
    for (const cert of certifications) {
      const title = cert.featured ? cert.name : (cert.abbrev ?? cert.name);
      expect(
        screen.getByRole("heading", { level: 3, name: title }),
      ).toBeInTheDocument();
      expect(screen.queryByText(cert.issuer)).toBeNull();
    }
  });

  it("labels the expiry date as the validity end", () => {
    render(<CertificationsSection certifications={certifications} />);
    const expiring = certifications.filter((c) => c.expiresDate).length;
    expect(screen.getAllByText(/^Valid until /)).toHaveLength(expiring);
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
