import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { PortfolioViewProvider } from "../../context/PortfolioViewContext";
import SummaryBlock from "../SummaryBlock";

const wrap = (ui, portfolio) => (
  <PortfolioViewProvider portfolio={portfolio}>{ui}</PortfolioViewProvider>
);

const resumeLayoutVariants = [
  ["projectManager", "projectManager"],
  ["dataScientist", "dataScientist"],
  ["agent", "agent"],
];

describe("SummaryBlock", () => {
  const prevSanitizeFlag = import.meta.env.VITE_SANITIZE_SUMMARY_LINKS_ENABLED;

  afterEach(() => {
    import.meta.env.VITE_SANITIZE_SUMMARY_LINKS_ENABLED = prevSanitizeFlag;
  });

  const basePortfolio = {
    _id: "p1",
    template: "projectManager",
    sections: [],
    socialLinks: {},
  };

  it("renders projectManager headline from data", () => {
    render(
      wrap(
        <SummaryBlock template="projectManager" name="Jane" title="Dev" bio="About me" />,
        basePortfolio
      )
    );
    expect(screen.getByText("Jane")).toBeInTheDocument();
    expect(screen.getByText("Dev")).toBeInTheDocument();
  });

  it("renders dataScientist terminal layout with whoami output", () => {
    render(
      wrap(
        <SummaryBlock
          template="dataScientist"
          name="DS User"
          title="Analyst"
          bio="My bio"
        />,
        { ...basePortfolio, template: "dataScientist" }
      )
    );
    expect(screen.getByText("whoami")).toBeInTheDocument();
    expect(screen.getByText("DS User")).toBeInTheDocument();
    expect(screen.getByText("Analyst")).toBeInTheDocument();
    expect(screen.getByText("My bio")).toBeInTheDocument();
  });

  it("renders agent template with about and summary sections", () => {
    render(
      wrap(
        <SummaryBlock
          template="agent"
          name="Agent"
          title="Builder"
          bio="About agent"
          summary="Short sum"
        />,
        { ...basePortfolio, template: "agent" }
      )
    );
    expect(screen.getByRole("heading", { name: /^about$/i })).toBeInTheDocument();
    expect(screen.getByText("About agent")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /^summary$/i })).toBeInTheDocument();
    expect(screen.getByText("Short sum")).toBeInTheDocument();
  });

  it("does not render placeholder phone when phone is empty", () => {
    render(
      wrap(
        <SummaryBlock template="agent" name="Sam" title="Owner" email="sam@example.test" />,
        { ...basePortfolio, template: "agent" }
      )
    );
    expect(screen.queryByText("+1 (555) 000-0000")).not.toBeInTheDocument();
    expect(screen.getByText("sam@example.test")).toBeInTheDocument();
  });

  it("shows social Connect links when portfolio has socialLinks", () => {
    render(
      wrap(
        <SummaryBlock template="projectManager" name="Social" title="T" />,
        {
          ...basePortfolio,
          socialLinks: { github: "https://github.com/u", website: "example.com" },
        }
      )
    );
    expect(screen.getByRole("heading", { name: /connect/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /^github$/i })).toHaveAttribute(
      "href",
      "https://github.com/u"
    );
    expect(screen.getByRole("link", { name: /^website$/i })).toHaveAttribute(
      "href",
      "https://example.com"
    );
  });

  describe("VITE_SANITIZE_SUMMARY_LINKS_ENABLED off (main DOM parity)", () => {
    beforeEach(() => {
      import.meta.env.VITE_SANITIZE_SUMMARY_LINKS_ENABLED = "";
    });

    it.each(resumeLayoutVariants)(
      "renders resume href unchanged for %s layout",
      (_label, template) => {
        const props = {
          template,
          name: "Resume User",
          title: "Role",
          resumeUrl: "javascript:alert(1)",
        };
        const portfolio = { ...basePortfolio, template };
        const { container: first } = render(wrap(<SummaryBlock {...props} />, portfolio));
        const html = first.innerHTML;
        cleanup();
        const { container: second } = render(wrap(<SummaryBlock {...props} />, portfolio));
        expect(second.innerHTML).toBe(html);
        expect(screen.getByRole("link", { name: /resume/i })).toBeInTheDocument();
      }
    );

    it.each(resumeLayoutVariants)(
      "passes through safe resume URLs unchanged for %s layout",
      (_label, template) => {
        const url = "https://cdn.example.test/resume.pdf";
        render(
          wrap(
            <SummaryBlock template={template} name="User" title="Role" resumeUrl={url} />,
            { ...basePortfolio, template }
          )
        );
        expect(screen.getByRole("link", { name: /resume/i })).toHaveAttribute("href", url);
      }
    );
  });

  describe("VITE_SANITIZE_SUMMARY_LINKS_ENABLED on (sanitized resumeUrl)", () => {
    beforeEach(() => {
      import.meta.env.VITE_SANITIZE_SUMMARY_LINKS_ENABLED = "true";
    });

    it.each(resumeLayoutVariants)(
      "omits resume link for dangerous URLs on %s layout",
      (_label, template) => {
        for (const bad of [
          "javascript:alert(1)",
          "data:text/plain,evil",
          "vbscript:msgbox(1)",
          "//evil.test/x",
          "/../etc",
          "   ",
        ]) {
          const { unmount } = render(
            wrap(
              <SummaryBlock template={template} name="User" title="Role" resumeUrl={bad} />,
              { ...basePortfolio, template }
            )
          );
          expect(screen.queryByRole("link", { name: /resume/i })).not.toBeInTheDocument();
          unmount();
        }
      }
    );

    it("allows https, http, and same-site resume paths", () => {
      render(
        wrap(
          <SummaryBlock
            template="projectManager"
            name="User"
            title="Role"
            resumeUrl="https://cdn.example.test/resume.pdf"
          />,
          basePortfolio
        )
      );
      expect(screen.getByRole("link", { name: /resume/i })).toHaveAttribute(
        "href",
        "https://cdn.example.test/resume.pdf"
      );

      cleanup();
      render(
        wrap(
          <SummaryBlock
            template="projectManager"
            name="User"
            title="Role"
            resumeUrl="http://files.example.test/resume.pdf"
          />,
          basePortfolio
        )
      );
      expect(screen.getByRole("link", { name: /resume/i })).toHaveAttribute(
        "href",
        "http://files.example.test/resume.pdf"
      );

      cleanup();
      render(
        wrap(
          <SummaryBlock
            template="projectManager"
            name="User"
            title="Role"
            resumeUrl="/files/resume.pdf"
          />,
          basePortfolio
        )
      );
      expect(screen.getByRole("link", { name: /resume/i })).toHaveAttribute(
        "href",
        "/files/resume.pdf"
      );
    });

    it("leaves mailto, tel, and social links unchanged when resume is rejected", () => {
      render(
        wrap(
          <SummaryBlock
            template="agent"
            name="Pat"
            title="Role"
            email="pat@example.test"
            phone="+15550100"
            resumeUrl="javascript:alert(1)"
          />,
          {
            ...basePortfolio,
            template: "agent",
            socialLinks: { linkedin: "linkedin.com/in/pat" },
          }
        )
      );
      expect(screen.getByRole("link", { name: /pat@example.test/i })).toHaveAttribute(
        "href",
        "mailto:pat@example.test"
      );
      expect(screen.getByRole("link", { name: /\+15550100/i })).toHaveAttribute(
        "href",
        "tel:+15550100"
      );
      expect(screen.getByRole("link", { name: /^linkedin$/i })).toHaveAttribute(
        "href",
        "https://linkedin.com/in/pat"
      );
      expect(screen.queryByRole("link", { name: /^resume$/i })).not.toBeInTheDocument();
    });
  });
});
