import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import CertificationsBlock from "../CertificationsBlock";

const sampleItem = {
  name: "Example Cert",
  issuer: "Example Test Board",
  credentialId: "CERT-1",
  url: "javascript:alert(1)",
};

describe("CertificationsBlock", () => {
  it("renders section title and credential name", () => {
    render(
      <CertificationsBlock
        template="agent"
        sectionTitle="Credentials"
        items={[{ name: "AWS SA", issuer: "Amazon" }]}
      />
    );
    expect(screen.getByRole("heading", { name: /credentials/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /aws sa/i })).toBeInTheDocument();
  });

  it("renders default placeholder card when items empty", () => {
    render(<CertificationsBlock template="agent" items={[]} />);
    expect(screen.getByRole("heading", { name: /add a credential/i })).toBeInTheDocument();
  });

  describe("VITE_COMPONENT_CERTIFICATIONS_ENABLED off (legacy DOM)", () => {
    beforeEach(() => {
      import.meta.env.VITE_COMPONENT_CERTIFICATIONS_ENABLED = "";
    });

    it("keeps stored verify links unchanged (stable output)", () => {
      const { container: first } = render(
        <CertificationsBlock template="agent" items={[sampleItem]} />
      );
      const html = first.innerHTML;
      cleanup();
      const { container: second } = render(
        <CertificationsBlock template="agent" items={[sampleItem]} />
      );
      expect(second.innerHTML).toBe(html);
      expect(screen.getByRole("link", { name: /verify credential/i })).toBeInTheDocument();
    });
  });

  describe("VITE_COMPONENT_CERTIFICATIONS_ENABLED on (sanitized)", () => {
    beforeEach(() => {
      import.meta.env.VITE_COMPONENT_CERTIFICATIONS_ENABLED = "true";
    });

    it("hides unsafe credential URLs and allows https links", () => {
      render(<CertificationsBlock template="agent" items={[sampleItem]} />);
      expect(screen.queryByRole("link", { name: /verify credential/i })).not.toBeInTheDocument();

      render(
        <CertificationsBlock
          template="agent"
          items={[{ ...sampleItem, url: "https://example.test/credential/cert-1" }]}
        />
      );
      expect(screen.getByRole("link", { name: /verify credential/i })).toHaveAttribute(
        "href",
        "https://example.test/credential/cert-1"
      );
    });

    it("allows same-site relative credential paths", () => {
      render(
        <CertificationsBlock
          template="agent"
          items={[{ name: "Local", issuer: "Org", url: "/credentials/local" }]}
        />
      );
      expect(screen.getByRole("link", { name: /verify credential/i })).toHaveAttribute(
        "href",
        "/credentials/local"
      );
    });

    it("rejects protocol-relative URLs", () => {
      render(
        <CertificationsBlock
          template="agent"
          items={[{ name: "Bad", issuer: "Org", url: "//evil.example.test/x" }]}
        />
      );
      expect(screen.queryByRole("link", { name: /verify credential/i })).not.toBeInTheDocument();
    });
  });
});