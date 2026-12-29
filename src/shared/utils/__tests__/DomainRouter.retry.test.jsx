import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import axios from "axios";
import { portfolioApi } from "@/shared/api/portfolioApi.js";

jest.mock("@/shared/config/domainSiteRetry.js", () => ({
  isDomainSiteRetryEnabled: jest.fn(() => true),
}));

jest.mock("@/shared/utils/windowHost.js", () => ({
  getBrowserHostname: jest.fn(() => "localhost"),
}));

jest.mock("axios", () => {
  const actual = jest.requireActual("axios");
  return {
    __esModule: true,
    default: {
      ...actual.default,
      get: jest.fn(),
    },
  };
});

jest.mock("@/shared/api/portfolioApi.js", () => ({
  portfolioApi: {
    getById: jest.fn(),
  },
}));

jest.mock("@/features/portfolios/unified/WidgetOverlay/WidgetOverlay.jsx", () => ({
  __esModule: true,
  default: () => <div data-testid="widget-overlay" />,
}));

jest.mock("@/features/portfolios/unified/PortfolioRenderer.jsx", () => ({
  __esModule: true,
  default: () => <div data-testid="portfolio-renderer">Renderer</div>,
}));

jest.mock("@/features/portfolios/unified/PortfolioEditor.jsx", () => ({
  __esModule: true,
  default: () => <div data-testid="portfolio-editor">Editor</div>,
}));

import { getBrowserHostname } from "@/shared/utils/windowHost.js";
import { isDomainSiteRetryEnabled } from "@/shared/config/domainSiteRetry.js";
import DomainRouter from "@/shared/utils/DomainRouter.jsx";

function axiosNetworkError(hostname) {
  const err = new Error("Server error");
  err.isAxiosError = true;
  err.response = { status: 503 };
  err.config = { url: `http://localhost:5001/api/domains/router/lookup?domain=${hostname}` };
  return err;
}

describe("DomainRouter retry (FEATURE_DOMAIN_SITE_RETRY_ENABLED)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    axios.get.mockReset();
    portfolioApi.getById.mockReset();
    isDomainSiteRetryEnabled.mockReturnValue(true);
    getBrowserHostname.mockReturnValue("offline.findvirtual.me");
  });

  test("shows Try again on portfolio subdomain lookup failure when retry flag is on", async () => {
    axios.get.mockRejectedValue(axiosNetworkError("offline.findvirtual.me"));

    render(
      <MemoryRouter>
        <DomainRouter>
          <div data-testid="main-app">App</div>
        </DomainRouter>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(
        screen.getByText("Could not load this site. Please try again later.")
      ).toBeInTheDocument();
    });
    expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
    expect(screen.queryByTestId("main-app")).toBeNull();
  });

  test("retry re-runs domain lookup and renders the portfolio on success", async () => {
    axios.get
      .mockRejectedValueOnce(axiosNetworkError("offline.findvirtual.me"))
      .mockResolvedValueOnce({
        data: { portfolioId: "507f1f77bcf86cd799439011", portfolioType: "agent" },
      });
    portfolioApi.getById.mockResolvedValue({
      data: {
        _id: "507f1f77bcf86cd799439011",
        template: "agent",
        sections: [{ type: "summary", order: 0, data: {} }],
      },
    });

    render(
      <MemoryRouter initialEntries={["/"]}>
        <DomainRouter>
          <div data-testid="main-app">App</div>
        </DomainRouter>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
    });

    await userEvent.click(screen.getByRole("button", { name: "Try again" }));

    await waitFor(() => {
      expect(screen.getByTestId("portfolio-renderer")).toBeInTheDocument();
    });
    expect(axios.get).toHaveBeenCalledTimes(2);
  });

  test("retry on portfolio load failure refetches getById", async () => {
    getBrowserHostname.mockReturnValue("mapped.custom.test");

    axios.get.mockResolvedValue({
      data: { portfolioId: "507f1f77bcf86cd799439011" },
    });

    const fail = new Error("Server error");
    fail.isAxiosError = true;
    fail.response = { status: 500 };
    portfolioApi.getById
      .mockRejectedValueOnce(fail)
      .mockResolvedValueOnce({
        data: {
          _id: "507f1f77bcf86cd799439011",
          template: "agent",
          sections: [{ type: "summary", order: 0, data: {} }],
        },
      });

    render(
      <MemoryRouter initialEntries={["/"]}>
        <DomainRouter>
          <div data-testid="main-app">App</div>
        </DomainRouter>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Try again" })).toBeInTheDocument();
    });

    await userEvent.click(screen.getByRole("button", { name: "Try again" }));

    await waitFor(() => {
      expect(screen.getByTestId("portfolio-renderer")).toBeInTheDocument();
    });
    expect(portfolioApi.getById).toHaveBeenCalledTimes(2);
  });

  test("does not show Try again for not_found errors", async () => {
    getBrowserHostname.mockReturnValue("missing.findvirtual.me");

    const err = new Error("Request failed");
    err.isAxiosError = true;
    err.response = { status: 404 };
    axios.get.mockRejectedValue(err);

    render(
      <MemoryRouter>
        <DomainRouter>
          <div data-testid="main-app">App</div>
        </DomainRouter>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(
        screen.getByText("This domain is not connected to a portfolio.")
      ).toBeInTheDocument();
    });
    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
  });

  test("hides Try again when retry flag is off", async () => {
    isDomainSiteRetryEnabled.mockReturnValue(false);
    axios.get.mockRejectedValue(axiosNetworkError("offline.findvirtual.me"));

    render(
      <MemoryRouter>
        <DomainRouter>
          <div data-testid="main-app">App</div>
        </DomainRouter>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(
        screen.getByText("Could not load this site. Please try again later.")
      ).toBeInTheDocument();
    });
    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
  });
});
