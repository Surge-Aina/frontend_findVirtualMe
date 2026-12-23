import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import PortfolioSectionNav from "../PortfolioSectionNav";

const heroSection = [{ _id: "h1", type: "hero", order: 0, visible: true, data: {} }];

function renderNav(overrides = {}) {
  return render(
    <MemoryRouter>
      <PortfolioSectionNav
        sections={heroSection}
        template="projectManager"
        brandTitle="Nav test"
        summaryData={{}}
        {...overrides}
      />
    </MemoryRouter>
  );
}

describe("PortfolioSectionNav resumeUrl", () => {
  afterEach(() => {
    import.meta.env.VITE_SANITIZE_SUMMARY_LINKS_ENABLED = "";
    cleanup();
  });

  describe("VITE_SANITIZE_SUMMARY_LINKS_ENABLED off", () => {
    beforeEach(() => {
      import.meta.env.VITE_SANITIZE_SUMMARY_LINKS_ENABLED = "";
    });

    it("keeps resume href unchanged (DOM parity)", () => {
      const props = {
        summaryData: { resumeUrl: "javascript:alert(1)" },
      };
      const { container: first } = renderNav(props);
      const html = first.innerHTML;
      cleanup();
      const { container: second } = renderNav(props);
      expect(second.innerHTML).toBe(html);
      expect(screen.getByRole("link", { name: /resume/i })).toBeInTheDocument();
    });

    it("shows safe https resume links", () => {
      const url = "https://cdn.example.test/resume.pdf";
      renderNav({ summaryData: { resumeUrl: url } });
      expect(screen.getByRole("link", { name: /resume/i })).toHaveAttribute("href", url);
    });
  });

  describe("VITE_SANITIZE_SUMMARY_LINKS_ENABLED on", () => {
    beforeEach(() => {
      import.meta.env.VITE_SANITIZE_SUMMARY_LINKS_ENABLED = "true";
    });

    it("omits dangerous resume links", () => {
      for (const bad of ["javascript:alert(1)", "data:text/plain,evil", "vbscript:msgbox(1)"]) {
        const { unmount } = renderNav({ summaryData: { resumeUrl: bad } });
        expect(screen.queryByRole("link", { name: /resume/i })).not.toBeInTheDocument();
        unmount();
      }
    });

    it("allows sanitized https resume links", () => {
      const url = "https://cdn.example.test/resume.pdf";
      renderNav({ template: "dataScientist", summaryData: { resumeUrl: url } });
      expect(screen.getByRole("link", { name: /resume/i })).toHaveAttribute("href", url);
    });
  });
});