import React from "react";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import PortfolioRenderer from "../PortfolioRenderer";
import { PortfolioProvider } from "@/shared/context/PortfolioContext";
import { AuthContext } from "@/shared/context/AuthContext";
import { BlockImage } from "../BlockImage";
import SeoBlock from "../blocks/SeoBlock";
import { PortfolioViewProvider } from "../context/PortfolioViewContext";
import { isPortfolioPublicPerfA11yEnabled } from "@/shared/config/portfolioPublicPerfA11y";

jest.mock("@/shared/config/portfolioPublicPerfA11y", () => ({
  ...jest.requireActual("@/shared/config/portfolioPublicPerfA11y"),
  isPortfolioPublicPerfA11yEnabled: jest.fn(),
}));

jest.mock("@/shared/api/portfolioApi", () => ({
  portfolioApi: {
    getById: jest.fn(),
  },
}));

jest.mock("../PortfolioSectionNav", () => ({
  __esModule: true,
  default: () => <nav data-testid="section-nav">Nav</nav>,
}));
jest.mock("../PortfolioFooter/PortfolioFooter", () => ({
  __esModule: true,
  default: () => <footer data-testid="footer">F</footer>,
}));
jest.mock("../WidgetOverlay/WidgetOverlay", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock("../blocks", () => ({
  __esModule: true,
  default: {
    hero: () => <div data-testid="hero-block">Hero</div>,
    seo: ({ siteTitle }) => <div data-testid="seo-block">{siteTitle}</div>,
    faq: () => <div data-testid="faq-block">FAQ</div>,
  },
}));

import { portfolioApi } from "@/shared/api/portfolioApi";

const auth = {
  user: null,
  login: jest.fn(),
  logout: jest.fn(),
  loading: false,
  token: null,
  refreshUser: jest.fn(),
  setUser: jest.fn(),
  setPendingFile: jest.fn(),
  pendingFile: null,
  contextLoggedIn: false,
  contextLogin: jest.fn(),
  contextLogout: jest.fn(),
};

function renderRoute(initialPath, prefetched) {
  return render(
    <AuthContext.Provider value={auth}>
      <PortfolioProvider>
        <MemoryRouter initialEntries={[initialPath]}>
          <Routes>
            <Route
              path="/portfolios/view/:id"
              element={<PortfolioRenderer portfolioData={prefetched} />}
            />
          </Routes>
        </MemoryRouter>
      </PortfolioProvider>
    </AuthContext.Provider>
  );
}

describe("portfolioPublicPerfA11y", () => {
  let originalTitle;

  beforeAll(() => {
    window.scrollTo = jest.fn();
    originalTitle = document.title;
  });

  beforeEach(() => {
    portfolioApi.getById.mockReset();
    isPortfolioPublicPerfA11yEnabled.mockReset();
    document.title = originalTitle;
  });

  afterAll(() => {
    document.title = originalTitle;
  });

  it("flag off: loading spinner has no status role", () => {
    isPortfolioPublicPerfA11yEnabled.mockReturnValue(false);
    portfolioApi.getById.mockReturnValue(new Promise(() => {}));
    renderRoute("/portfolios/view/abc123", null);
    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("flag on: loading announces status and duplicate sections get unique ids", async () => {
    isPortfolioPublicPerfA11yEnabled.mockReturnValue(true);
    const data = {
      _id: "p1",
      template: "handyman",
      owner: "o1",
      title: "T",
      sections: [
        { _id: "f1", type: "faq", order: 0, data: {}, visible: true },
        { _id: "f2", type: "faq", order: 1, data: {}, visible: true },
        { type: "hero", order: 2, data: {}, visible: true },
        {
          type: "seo",
          order: 3,
          data: { siteTitle: "SEO Title", metaDescription: "Desc" },
          visible: true,
        },
      ],
    };
    renderRoute("/portfolios/view/p1", data);
    expect(screen.getAllByTestId("faq-block")).toHaveLength(2);
    expect(document.getElementById("faq")).toBeTruthy();
    expect(document.getElementById("section-f2")).toBeTruthy();
    await waitFor(() => {
      expect(document.title).toBe("SEO Title");
    });
  });

  it("flag on: fetch error is alert with retry", async () => {
    isPortfolioPublicPerfA11yEnabled.mockReturnValue(true);
    const user = userEvent.setup();
    portfolioApi.getById
      .mockRejectedValueOnce({ response: { data: { error: "missing" } } })
      .mockResolvedValueOnce({
        data: {
          _id: "p2",
          template: "handyman",
          sections: [{ type: "hero", order: 0, data: {}, visible: true }],
        },
      });
    renderRoute("/portfolios/view/bad", null);
    expect(await screen.findByRole("alert")).toHaveTextContent(/missing/i);
    await user.click(screen.getByRole("button", { name: /try again/i }));
    expect(await screen.findByTestId("hero-block")).toBeInTheDocument();
    expect(portfolioApi.getById).toHaveBeenCalledTimes(2);
  });

  it("flag on: BlockImage adds lazy and priority attrs", () => {
    isPortfolioPublicPerfA11yEnabled.mockReturnValue(true);
    const { rerender } = render(
      <BlockImage src="https://x.test/a.png" alt="A" layout="gallery" />
    );
    expect(screen.getByRole("img")).toHaveAttribute("loading", "lazy");
    rerender(
      <BlockImage priority src="https://x.test/a.png" alt="A" layout="gallery" />
    );
    expect(screen.getByRole("img")).toHaveAttribute("loading", "eager");
    expect(screen.getByRole("img")).toHaveAttribute("fetchpriority", "high");
  });

  it("flag on: hidden SEO section does not override document title", async () => {
    isPortfolioPublicPerfA11yEnabled.mockReturnValue(true);
    document.title = "Prior Title";
    const data = {
      _id: "p-hidden-seo",
      template: "handyman",
      title: "Fallback Site Name",
      owner: "o1",
      sections: [
        { type: "hero", order: 0, data: {}, visible: true },
        {
          type: "seo",
          order: 1,
          data: { siteTitle: "Hidden SEO Title", metaDescription: "Hidden" },
          visible: false,
        },
      ],
    };
    const { unmount } = renderRoute("/portfolios/view/p-hidden-seo", data);
    await waitFor(() => {
      expect(screen.getByTestId("hero-block")).toBeInTheDocument();
    });
    expect(document.title).toBe("Fallback Site Name");
    unmount();
    expect(document.title).toBe("Prior Title");
  });

  it("flag on: single-section view applies visible SEO metadata when another tab is active", async () => {
    isPortfolioPublicPerfA11yEnabled.mockReturnValue(true);
    document.title = "Before";
    const data = {
      _id: "p-single",
      template: "healthcare",
      title: "Clinic Name",
      owner: "o1",
      sections: [
        { type: "hero", order: 0, data: {}, visible: true },
        {
          type: "seo",
          order: 1,
          data: { siteTitle: "Visible SEO Title", metaDescription: "X" },
          visible: true,
        },
      ],
    };
    renderRoute("/portfolios/view/p-single#hero", data);
    await waitFor(() => {
      expect(screen.getByTestId("hero-block")).toBeInTheDocument();
    });
    expect(document.title).toBe("Visible SEO Title");
  });

  it("flag on: SeoBlock defers metadata until renderer applies it", async () => {
    isPortfolioPublicPerfA11yEnabled.mockReturnValue(true);
    const portfolio = {
      _id: "p3",
      template: "handyman",
      sections: [],
    };
    render(
      <PortfolioViewProvider portfolio={portfolio}>
        <SeoBlock siteTitle="Deferred" metaDescription="D" />
      </PortfolioViewProvider>
    );
    fireEvent.click(document.body);
    expect(document.title).not.toBe("Deferred");
  });
});