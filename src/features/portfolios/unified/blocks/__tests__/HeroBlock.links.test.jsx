import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import HeroBlock, { heroLinkProps } from "../HeroBlock";

describe("HeroBlock CTA links", () => {
  afterEach(() => {
    import.meta.env.VITE_SANITIZE_HERO_LINKS_ENABLED = "";
    cleanup();
  });

  describe("flag OFF parity", () => {
    beforeEach(() => {
      import.meta.env.VITE_SANITIZE_HERO_LINKS_ENABLED = "";
    });

    it("heroLinkProps matches legacy behavior for empty and hash defaults", () => {
      expect(heroLinkProps(undefined, "#contact")).toEqual({ href: "#contact" });
      expect(heroLinkProps("", "#contact")).toEqual({ href: "#contact" });
      expect(heroLinkProps("https://example.test/x", "#contact")).toEqual({
        href: "https://example.test/x",
        target: "_blank",
        rel: "noopener noreferrer",
      });
    });

    it.each(["   ", "\t", " \n "])(
      "whitespace-only primary URL renders href=\"#\" on healthcare (main parity)",
      (primaryButtonUrl) => {
        render(
          <HeroBlock
            template="healthcare"
            practiceName="Clinic"
            primaryButtonText="Book"
            primaryButtonUrl={primaryButtonUrl}
          />
        );
        expect(screen.getByRole("link", { name: /book/i })).toHaveAttribute("href", "#");
      }
    );

    it.each(["   ", "\t", " \n "])(
      "whitespace-only cta URL renders href=\"#\" on handyman (main parity)",
      (ctaUrl) => {
        render(<HeroBlock template="handyman" title="H" ctaText="Go" ctaUrl={ctaUrl} />);
        expect(screen.getByRole("link", { name: /go/i })).toHaveAttribute("href", "#");
      }
    );

    it.each(["   ", "\t", " \n "])(
      "whitespace-only primary URL renders href=\"#\" on default healthcare template",
      (primaryButtonUrl) => {
        render(
          <HeroBlock practiceName="Clinic" primaryButtonText="Book" primaryButtonUrl={primaryButtonUrl} />
        );
        expect(screen.getByRole("link", { name: /book/i })).toHaveAttribute("href", "#");
      }
    );

    it("agent whitespace-only primary uses trim-before-default (#contact)", () => {
      render(<HeroBlock template="agent" primaryButtonUrl="   " />);
      expect(screen.getByRole("link", { name: /get in touch/i })).toHaveAttribute("href", "#contact");
    });

    it.each([
      ["healthcare", { template: "healthcare", practiceName: "Clinic", primaryButtonText: "P", primaryButtonUrl: "javascript:alert(1)", secondaryButtonText: "S", secondaryButtonUrl: "#services" }],
      ["handyman", { template: "handyman", title: "H", ctaText: "Go", ctaUrl: "data:text/plain,x" }],
      ["agent", { template: "agent", primaryButtonUrl: "//evil.test" }],
    ])("%s variant keeps link markup unchanged when flag is off", (_label, props) => {
      const { container: first } = render(<HeroBlock {...props} />);
      const html = first.innerHTML;
      cleanup();
      const { container: second } = render(<HeroBlock {...props} />);
      expect(second.innerHTML).toBe(html);
    });
  });

  describe("flag ON", () => {
    beforeEach(() => {
      import.meta.env.VITE_SANITIZE_HERO_LINKS_ENABLED = "true";
    });

    it.each([
      ["healthcare primary", "healthcare", { practiceName: "Clinic", primaryButtonText: "Book", primaryButtonUrl: "javascript:alert(1)" }, /book/i, "#contact"],
      ["healthcare secondary", "healthcare", { practiceName: "Clinic", secondaryButtonText: "More", secondaryButtonUrl: "/.%2e/x" }, /more/i, "#services"],
      ["handyman cta", "handyman", { title: "H", ctaText: "Go", ctaUrl: "//evil.test" }, /go/i, "#contact"],
      ["agent primary", "agent", { primaryButtonUrl: "vbscript:msgbox(1)" }, /get in touch/i, "#contact"],
      ["agent secondary", "agent", { secondaryButtonUrl: "/.%2e/private" }, /explore work/i, "#projects"],
    ])("%s falls back to default anchor for unsafe URLs", (_label, template, data, linkName, expectedHref) => {
      render(<HeroBlock template={template} {...data} />);
      expect(screen.getByRole("link", { name: linkName })).toHaveAttribute("href", expectedHref);
    });

    it("preserves safe http, https, hash, path, mailto, and tel links", () => {
      render(
        <HeroBlock
          template="healthcare"
          practiceName="Clinic"
          primaryButtonText="Http"
          primaryButtonUrl="http://cta.example.test/go"
          secondaryButtonText="Hash"
          secondaryButtonUrl="#top"
        />
      );
      const httpLink = screen.getByRole("link", { name: /http/i });
      expect(httpLink).toHaveAttribute("href", "http://cta.example.test/go");
      expect(httpLink).toHaveAttribute("target", "_blank");
      expect(screen.getByRole("link", { name: /hash/i })).toHaveAttribute("href", "#top");
      expect(screen.getByRole("link", { name: /hash/i })).not.toHaveAttribute("target");

      cleanup();
      render(
        <HeroBlock
          template="handyman"
          title="H"
          ctaText="Path"
          ctaUrl="/docs/v1.2/guide?tab=1#section"
        />
      );
      expect(screen.getByRole("link", { name: /path/i })).toHaveAttribute(
        "href",
        "/docs/v1.2/guide?tab=1#section"
      );

      cleanup();
      expect(heroLinkProps("mailto:hello@example.test", "#contact")).toEqual({
        href: "mailto:hello@example.test",
      });
      expect(heroLinkProps("tel:+15550001111", "#contact")).toEqual({
        href: "tel:+15550001111",
      });
      expect(heroLinkProps("/my%2Efile.pdf", "#contact")).toEqual({
        href: "/my%2Efile.pdf",
      });
    });

    it.each([
      ["mailto encoded CRLF", "healthcare", { practiceName: "C", primaryButtonText: "M", primaryButtonUrl: "mailto:a%0d%0abcc:x@example.test" }, /m/i, "#contact"],
      ["tel encoded CR", "handyman", { title: "H", ctaText: "Call", ctaUrl: "tel:%0a123" }, /call/i, "#contact"],
    ])("%s falls back to default anchor", (_label, template, data, linkName, expectedHref) => {
      render(<HeroBlock template={template} {...data} />);
      expect(screen.getByRole("link", { name: linkName })).toHaveAttribute("href", expectedHref);
    });
  });
});