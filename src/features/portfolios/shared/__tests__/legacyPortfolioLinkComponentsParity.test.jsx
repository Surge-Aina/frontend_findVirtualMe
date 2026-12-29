import React from "react";
import { render, screen, act } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import SocialLinks from "../../_legacy/data-scientist/components/common/SocialLinks";
import ContactPage from "../../_legacy/data-scientist/components/pages/ContactPage";
import HomePage from "../../_legacy/data-scientist/components/pages/HomePage";
import { ProjectDetailsModal } from "../../_legacy/data-scientist/components/pages/ProjectsPage";
import ProjectsCard from "../../_legacy/project-manager/components/projectManager/ProjectsCard";
import SummaryCard from "../../_legacy/project-manager/components/projectManager/SummaryCard";
import { AuthContext } from "@/shared/context/AuthContext";

jest.mock("@/shared/config/sanitizeLegacyPortfolioLinks", () => ({
  isSanitizeLegacyPortfolioLinksEnabled: jest.fn(),
}));

jest.mock("../../_legacy/data-scientist/context/PortfolioContext", () => ({
  usePortfolio: jest.fn(),
}));

jest.mock("../../_legacy/data-scientist/components/common/Terminal", () => () => (
  <div data-testid="terminal-mock" />
));

jest.mock("@/shared/api/safeLog", () => ({ logApiError: jest.fn() }));
jest.mock("@/shared/api/axiosAuth", () => ({ __esModule: true, default: { post: jest.fn() }, authFailureMessage: () => "" }));
jest.mock("@/shared/utils/portfolioEditLogger", () => ({
  startTracking: jest.fn(),
  stopTracking: jest.fn(),
  logPortfolioAction: jest.fn(),
}));
jest.mock("@/shared/utils/safeWindowOpen", () => ({ openResumeLink: jest.fn() }));

const { isSanitizeLegacyPortfolioLinksEnabled } = require("@/shared/config/sanitizeLegacyPortfolioLinks");
const { usePortfolio } = require("../../_legacy/data-scientist/context/PortfolioContext");

const FALSY_HREFS = [
  { label: "null", value: null },
  { label: "undefined", value: undefined },
  { label: "empty string", value: "" },
  { label: "false", value: false },
  { label: "zero", value: 0 },
];

function renderWithAuth(ui) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <AuthContext.Provider value={{ user: null }}>{ui}</AuthContext.Provider>
    </QueryClientProvider>
  );
}

describe("legacy portfolio link DOM parity", () => {
  beforeEach(() => {
    isSanitizeLegacyPortfolioLinksEnabled.mockReset();
  });

  describe("flag OFF", () => {
    beforeEach(() => {
      isSanitizeLegacyPortfolioLinksEnabled.mockReturnValue(false);
    });

    it.each(FALSY_HREFS)("SocialLinks does not render github when value is $label", ({ value }) => {
      usePortfolio.mockReturnValue({
        loading: false,
        portfolio: {
          contact: [{ content: { email: "user@example.test", github: value, linkedin: "https://linkedin.com/in/user" } }],
        },
      });
      render(<SocialLinks />);
      expect(screen.queryByTitle("View GitHub Profile")).not.toBeInTheDocument();
      expect(screen.getByTitle("View LinkedIn Profile")).toBeInTheDocument();
    });

    it.each(FALSY_HREFS)("ContactPage does not render github social when value is $label", ({ value }) => {
      usePortfolio.mockReturnValue({
        portfolio: {
          email: "user@example.test",
          location: "Test City",
          socialLinks: { github: value, linkedin: "https://linkedin.com/in/user" },
        },
      });
      const { container } = render(<ContactPage />);
      const socialAnchors = container.querySelectorAll(".border-t.border-gray-200 a[href]");
      expect(socialAnchors.length).toBe(1);
      expect(socialAnchors[0]).toHaveAttribute("href", "https://linkedin.com/in/user");
    });

    it.each(FALSY_HREFS)("HomePage does not render github icon when value is $label", ({ value }) => {
      jest.useFakeTimers();
      usePortfolio.mockReturnValue({
        loading: false,
        error: null,
        portfolio: {
          summary: "About",
          email: "user@example.test",
          location: "Test",
          socialLinks: { github: value, linkedin: "https://linkedin.com/in/user" },
          education: [],
          experience: [],
        },
      });
      render(<HomePage />);
      act(() => {
        jest.advanceTimersByTime(2000);
      });
      expect(screen.queryByLabelText("GitHub Profile")).not.toBeInTheDocument();
      jest.useRealTimers();
    });

    it.each(FALSY_HREFS)(
      "ProjectDetailsModal still renders link row for empty-ish url ($label)",
      ({ value }) => {
        const { container } = render(
          <ProjectDetailsModal
            project={{
              title: "Synthetic",
              content: { links: [{ url: value, label: "Demo" }] },
            }}
            onClose={() => {}}
          />
        );
        expect(screen.getByText("Demo")).toBeInTheDocument();
        expect(container.querySelectorAll("a").length).toBeGreaterThanOrEqual(1);
      }
    );

    it("ProjectsCard omits project link block when link is empty string", () => {
      renderWithAuth(
        <ProjectsCard
          portfolio={{
            _id: "507f1f77bcf86cd799439011",
            projects: [{ name: "P1", description: "D", link: "" }],
          }}
        />
      );
      expect(screen.queryByText("View Project")).not.toBeInTheDocument();
    });

    it.each(FALSY_HREFS.filter((x) => x.label !== "empty string"))(
      "SummaryCard hides github icon when social is $label",
      ({ value }) => {
        const { container } = renderWithAuth(
          <SummaryCard
            portfolio={{
              socialLinks: { github: value, linkedin: "https://linkedin.com/in/user", website: "" },
            }}
          />
        );
        expect(container.querySelector('[aria-label="GitHub"]')).toBeNull();
      }
    );
  });

  describe("flag ON", () => {
    beforeEach(() => {
      isSanitizeLegacyPortfolioLinksEnabled.mockReturnValue(true);
    });

    it("SocialLinks allows same-site root / for github", () => {
      usePortfolio.mockReturnValue({
        loading: false,
        portfolio: {
          contact: [{ content: { github: "/", linkedin: "https://linkedin.com/in/user" } }],
        },
      });
      render(<SocialLinks />);
      expect(screen.getByTitle("View GitHub Profile")).toHaveAttribute("href", "/");
    });

    it("ContactPage allows / for linkedin", () => {
      usePortfolio.mockReturnValue({
        portfolio: {
          email: "user@example.test",
          socialLinks: { github: "", linkedin: "/" },
        },
      });
      const { container } = render(<ContactPage />);
      expect(container.querySelector('.border-t.border-gray-200 a[href="/"]')).toBeTruthy();
    });

    it("HomePage allows / for github", () => {
      jest.useFakeTimers();
      usePortfolio.mockReturnValue({
        loading: false,
        error: null,
        portfolio: {
          summary: "About",
          socialLinks: { github: "/", linkedin: "" },
          education: [],
          experience: [],
        },
      });
      render(<HomePage />);
      act(() => {
        jest.advanceTimersByTime(2000);
      });
      expect(screen.getByLabelText("GitHub Profile")).toHaveAttribute("href", "/");
      jest.useRealTimers();
    });

    it("ProjectDetailsModal allows / project url", () => {
      const { container } = render(
        <ProjectDetailsModal
          project={{
            title: "Synthetic",
            content: { links: [{ url: "/", label: "Home" }] },
          }}
          onClose={() => {}}
        />
      );
      expect(container.querySelector('a[href="/"]')).toBeTruthy();
    });

    it("ProjectsCard allows / project link", () => {
      renderWithAuth(
        <ProjectsCard
          portfolio={{
            _id: "507f1f77bcf86cd799439011",
            projects: [{ name: "P1", description: "D", link: "/" }],
          }}
        />
      );
      expect(screen.getByText("View Project").closest("a")).toHaveAttribute("href", "/");
    });

    it("SummaryCard allows / website link", () => {
      const { container } = renderWithAuth(
        <SummaryCard
          portfolio={{
            socialLinks: { github: "", linkedin: "", website: "/" },
          }}
        />
      );
      expect(container.querySelector('[aria-label="Portfolio"]')).toHaveAttribute("href", "/");
    });
  });
});