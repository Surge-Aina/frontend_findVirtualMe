import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import ClientLogosBlock from "../ClientLogosBlock";

const dangerousItem = {
  name: "Evil Corp",
  logoUrl: "//evil.example.test/logo.png",
  url: "javascript:alert(1)",
};

describe("ClientLogosBlock", () => {
  it("renders logo image when logoUrl provided", () => {
    render(
      <ClientLogosBlock
        template="agent"
        sectionTitle="Partners"
        items={[{ name: "Acme", logoUrl: "https://example.com/logo.png" }]}
      />
    );
    expect(screen.getByRole("heading", { name: /partners/i })).toBeInTheDocument();
    const img = screen.getByRole("img", { name: /acme/i });
    expect(img).toHaveAttribute("src", "https://example.com/logo.png");
  });

  it("wraps logo in external link when url provided", () => {
    render(
      <ClientLogosBlock
        items={[{ name: "Beta", logoUrl: "https://example.com/b.png", url: "https://beta.example" }]}
      />
    );
    const link = screen.getByRole("link", { name: /beta/i });
    expect(link).toHaveAttribute("href", "https://beta.example");
  });

  describe("VITE_COMPONENT_CLIENT_LOGOS_ENABLED off (legacy DOM)", () => {
    beforeEach(() => {
      import.meta.env.VITE_COMPONENT_CLIENT_LOGOS_ENABLED = "";
    });

    it("renders raw logoUrl and url (stable output)", () => {
      const { container: first } = render(
        <ClientLogosBlock items={[dangerousItem]} />
      );
      const html = first.innerHTML;
      cleanup();
      const { container: second } = render(
        <ClientLogosBlock items={[dangerousItem]} />
      );
      expect(second.innerHTML).toBe(html);
      expect(screen.getByRole("img", { name: /evil corp/i })).toHaveAttribute(
        "src",
        "//evil.example.test/logo.png"
      );
      expect(screen.getByRole("link", { name: /evil corp/i })).toBeInTheDocument();
    });
  });

  describe("VITE_COMPONENT_CLIENT_LOGOS_ENABLED on (sanitized)", () => {
    beforeEach(() => {
      import.meta.env.VITE_COMPONENT_CLIENT_LOGOS_ENABLED = "true";
    });

    it("falls back to logo name text when logoUrl is rejected", () => {
      render(<ClientLogosBlock items={[dangerousItem]} />);
      expect(screen.queryByRole("img", { name: /evil corp/i })).not.toBeInTheDocument();
      expect(screen.getByText("Evil Corp")).toBeInTheDocument();
    });

    it("omits link when url is rejected and renders valid https assets", () => {
      render(
        <ClientLogosBlock
          items={[
            {
              name: "Safe Co",
              logoUrl: "https://cdn.example.test/logo.png",
              url: "https://example.test/partners/safe",
            },
          ]}
        />
      );
      expect(screen.getByRole("img", { name: /safe co/i })).toHaveAttribute(
        "src",
        "https://cdn.example.test/logo.png"
      );
      expect(screen.getByRole("link", { name: /safe co/i })).toHaveAttribute(
        "href",
        "https://example.test/partners/safe"
      );
    });

    it("hides javascript, data, and vbscript logo URLs", () => {
      render(
        <ClientLogosBlock
          items={[
            {
              name: "Risky",
              logoUrl: "data:image/png;base64,abc",
              url: "vbscript:msgbox(1)",
            },
          ]}
        />
      );
      expect(screen.queryByRole("img")).not.toBeInTheDocument();
      expect(screen.getByText("Risky")).toBeInTheDocument();
      expect(screen.queryByRole("link")).not.toBeInTheDocument();
    });
  });
});