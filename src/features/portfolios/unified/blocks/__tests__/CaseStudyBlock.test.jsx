import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import CaseStudyBlock from "../CaseStudyBlock";

const dangerousLink = "javascript:alert(document.domain)";

describe("CaseStudyBlock", () => {
  it("renders custom title and challenge section", () => {
    render(
      <CaseStudyBlock
        template="agent"
        title="Synthetic rollout @example.test"
        challenge="Legacy stack"
        solution="Cloud migration"
        outcome="40% faster"
      />
    );
    expect(screen.getByRole("heading", { name: /synthetic rollout/i })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /^challenge$/i })).toBeInTheDocument();
    expect(screen.getByText(/legacy stack/i)).toBeInTheDocument();
  });

  describe("VITE_COMPONENT_CASE_STUDY_ENABLED off (legacy DOM)", () => {
    beforeEach(() => {
      import.meta.env.VITE_COMPONENT_CASE_STUDY_ENABLED = "";
    });

    it("renders unsafe link href unchanged (stable output)", () => {
      const props = {
        template: "dataScientist",
        title: "DS Case",
        link: dangerousLink,
      };
      const { container: first } = render(<CaseStudyBlock {...props} />);
      const html = first.innerHTML;
      cleanup();
      const { container: second } = render(<CaseStudyBlock {...props} />);
      expect(second.innerHTML).toBe(html);
      expect(screen.getByRole("link", { name: /view full case study/i })).toHaveAttribute(
        "target",
        "_blank"
      );
    });
  });

  describe("VITE_COMPONENT_CASE_STUDY_ENABLED on (sanitized)", () => {
    beforeEach(() => {
      import.meta.env.VITE_COMPONENT_CASE_STUDY_ENABLED = "true";
    });

    it("hides rejected schemes and protocol-relative URLs", () => {
      for (const bad of [
        "javascript:alert(1)",
        "data:text/html,evil",
        "vbscript:msgbox(1)",
        "//evil.example.test/study",
      ]) {
        const { unmount } = render(
          <CaseStudyBlock template="agent" title="Case" link={bad} />
        );
        expect(screen.queryByRole("link", { name: /view full case study/i })).not.toBeInTheDocument();
        unmount();
      }
    });

    it("renders https, http, and same-site paths", () => {
      render(
        <CaseStudyBlock
          template="agent"
          title="HTTPS case"
          link="https://example.test/case-studies/one"
        />
      );
      expect(screen.getByRole("link", { name: /view full case study/i })).toHaveAttribute(
        "href",
        "https://example.test/case-studies/one"
      );

      cleanup();
      render(
        <CaseStudyBlock
          template="agent"
          title="HTTP case"
          link="http://example.test/case-studies/two"
        />
      );
      expect(screen.getByRole("link", { name: /view full case study/i })).toHaveAttribute(
        "href",
        "http://example.test/case-studies/two"
      );

      cleanup();
      render(
        <CaseStudyBlock template="agent" title="Path case" link="/portfolio/case-studies/three" />
      );
      expect(screen.getByRole("link", { name: /view full case study/i })).toHaveAttribute(
        "href",
        "/portfolio/case-studies/three"
      );
    });
  });
});