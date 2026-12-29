import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import UserProfile from "../UserProfile";
import { AuthContext } from "@/shared/context/AuthContext";
import axiosAuth from "@/shared/api/axiosAuth";
import { portfolioApi } from "@/shared/api/portfolioApi";

jest.mock("@/shared/config/byodAttachUi", () => ({
  isByodAttachUiEnabled: jest.fn(() => false),
}));

jest.mock("@/shared/api/portfolioApi", () => ({
  portfolioApi: {
    getMine: jest.fn(),
  },
}));

jest.mock("@/shared/api/axiosAuth", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    patch: jest.fn(),
    post: jest.fn(),
    delete: jest.fn(),
  },
}));

jest.mock("react-toastify", () => ({
  toast: { error: jest.fn(), success: jest.fn(), info: jest.fn() },
}));

const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

jest.mock("../ManageBillingComponent", () => () => null);
jest.mock("../PortfolioBranding", () => () => null);
jest.mock("../QRWidgetSettings", () => () => null);
jest.mock("../PrivacyPolicy", () => () => null);
jest.mock("../TermsOfService", () => () => null);

const { isByodAttachUiEnabled } = require("@/shared/config/byodAttachUi");

const syntheticUser = {
  _id: "user-byod-test",
  email: "owner@example.test",
  firstName: "Domain",
  lastName: "Owner",
  token: "synthetic-token",
  portfolios: [
    {
      _id: "portfolio-ref-1",
      portfolioId: "507f1f77bcf86cd799439099",
      portfolioType: "healthcare",
    },
  ],
};

function mockDomainApis() {
  axiosAuth.get.mockImplementation((url) => {
    if (url === "/api/domains/router") {
      return Promise.resolve({
        data: [
          {
            _id: "domain-row-1",
            domain: "demo.example.test",
            createdAt: "2025-06-01T12:00:00.000Z",
            portfolioId: "",
          },
        ],
      });
    }
    if (String(url).includes("/api/domains/myDomains")) {
      return Promise.resolve({ data: { domains: [] } });
    }
    if (url === "/api/vouchers/my") {
      return Promise.resolve({ data: [] });
    }
    return Promise.resolve({ data: {} });
  });
}

function renderDomainTab(initialEntry = "/profile?tab=Domain%20Management") {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  mockDomainApis();

  return render(
    <QueryClientProvider client={queryClient}>
      <AuthContext.Provider
        value={{
          user: syntheticUser,
          setUser: jest.fn(),
          token: "synthetic-token",
        }}
      >
        <MemoryRouter initialEntries={[initialEntry]}>
          <UserProfile />
        </MemoryRouter>
      </AuthContext.Provider>
    </QueryClientProvider>
  );
}

describe("BYOD attach UI (UserProfile)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    isByodAttachUiEnabled.mockReturnValue(false);
    portfolioApi.getMine.mockResolvedValue({
      data: {
        portfolios: [
          {
            _id: "60c72b2f9b1d8b001f123456",
            template: "handyman",
            title: "Handy Sites",
          },
        ],
      },
    });
  });

  it("does not call portfolioApi.getMine when the attach UI flag is off", async () => {
    renderDomainTab();

    await waitFor(() => {
      expect(screen.getByRole("link", { name: "demo.example.test" })).toBeInTheDocument();
    });

    expect(portfolioApi.getMine).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: "Verify" })).toBeInTheDocument();
  });

  it("loads mine portfolios, preselects ?portfolioId=, and shows inline attach errors when flag is on", async () => {
    isByodAttachUiEnabled.mockReturnValue(true);
    const user = userEvent.setup();

    renderDomainTab(
      "/profile?tab=Domain%20Management&portfolioId=60c72b2f9b1d8b001f123456"
    );

    await waitFor(() => {
      expect(portfolioApi.getMine).toHaveBeenCalled();
    });

    const portfolioSelect = await screen.findByLabelText("Portfolio");
    expect(portfolioSelect).toHaveValue("60c72b2f9b1d8b001f123456");

    const domainInput = screen.getByLabelText("Domain hostname");
    await user.clear(domainInput);
    await user.type(domainInput, "https://www.portfolio.example.com/");
    await user.tab();
    expect(domainInput).toHaveValue("www.portfolio.example.com");
    axiosAuth.post.mockResolvedValueOnce({
      data: { domain: "www.portfolio.example.com", records: [] },
    });
    await user.click(screen.getByRole("button", { name: "Add Domain" }));

    await waitFor(() => {
      expect(axiosAuth.post).toHaveBeenCalledWith(
        expect.stringContaining("/api/domains/custom"),
        expect.objectContaining({
          domain: "www.portfolio.example.com",
          portfolioId: "60c72b2f9b1d8b001f123456",
        })
      );
    });
  });

  it("rejects hostnames with an explicit port", async () => {
    isByodAttachUiEnabled.mockReturnValue(true);
    const user = userEvent.setup();
    renderDomainTab("/profile?tab=Domain%20Management");

    await waitFor(() => {
      expect(portfolioApi.getMine).toHaveBeenCalled();
    });

    const domainInput = screen.getByLabelText("Domain hostname");
    await user.type(domainInput, "https://shop.example.test:443");
    await user.click(screen.getByRole("button", { name: "Add Domain" }));

    expect(await screen.findByText("Invalid domain format")).toBeInTheDocument();
    expect(axiosAuth.post).not.toHaveBeenCalled();
  });

  it("allows clearing the portfolio when ?portfolioId= is still in the URL", async () => {
    isByodAttachUiEnabled.mockReturnValue(true);
    const user = userEvent.setup();
    portfolioApi.getMine.mockResolvedValue({
      data: {
        portfolios: [
          {
            _id: "60c72b2f9b1d8b001f123456",
            template: "handyman",
            title: "Query Target",
          },
        ],
      },
    });

    renderDomainTab(
      "/profile?tab=Domain%20Management&portfolioId=60c72b2f9b1d8b001f123456"
    );

    const portfolioSelect = await screen.findByLabelText("Portfolio");
    await waitFor(() => {
      expect(portfolioSelect).toHaveValue("60c72b2f9b1d8b001f123456");
    });

    await user.selectOptions(portfolioSelect, "");
    expect(portfolioSelect).toHaveValue("");

    await waitFor(() => {
      expect(screen.getByLabelText("Portfolio")).toHaveValue("");
    });
  });

  it("keeps the user portfolio choice after ?portfolioId= was applied initially", async () => {
    isByodAttachUiEnabled.mockReturnValue(true);
    const user = userEvent.setup();
    portfolioApi.getMine.mockResolvedValue({
      data: {
        portfolios: [
          {
            _id: "60c72b2f9b1d8b001f123456",
            template: "handyman",
            title: "Query Target",
          },
        ],
      },
    });

    renderDomainTab(
      "/profile?tab=Domain%20Management&portfolioId=60c72b2f9b1d8b001f123456"
    );

    const portfolioSelect = await screen.findByLabelText("Portfolio");
    await waitFor(() => {
      expect(portfolioSelect).toHaveValue("60c72b2f9b1d8b001f123456");
    });

    await user.selectOptions(portfolioSelect, "507f1f77bcf86cd799439099");
    expect(portfolioSelect).toHaveValue("507f1f77bcf86cd799439099");

    await waitFor(() => {
      expect(portfolioSelect).toHaveValue("507f1f77bcf86cd799439099");
    });
  });

  it("preselects from ?portfolioId= on each new visit with a different query", async () => {
    isByodAttachUiEnabled.mockReturnValue(true);

    const first = renderDomainTab(
      "/profile?tab=Domain%20Management&portfolioId=60c72b2f9b1d8b001f123456"
    );
    await waitFor(() => {
      expect(screen.getByLabelText("Portfolio")).toHaveValue("60c72b2f9b1d8b001f123456");
    });
    first.unmount();

    renderDomainTab(
      "/profile?tab=Domain%20Management&portfolioId=507f1f77bcf86cd799439099"
    );
    await waitFor(() => {
      expect(screen.getByLabelText("Portfolio")).toHaveValue("507f1f77bcf86cd799439099");
    });
  });

  it("ignores ?portfolioId= when that portfolio is not in the loaded list", async () => {
    isByodAttachUiEnabled.mockReturnValue(true);
    renderDomainTab("/profile?tab=Domain%20Management&portfolioId=not-in-list");

    await waitFor(() => {
      expect(portfolioApi.getMine).toHaveBeenCalled();
    });

    const portfolioSelect = await screen.findByLabelText("Portfolio");
    expect(portfolioSelect).toHaveValue("");
  });

  it("shows a generic message for 5xx add-domain errors", async () => {
    isByodAttachUiEnabled.mockReturnValue(true);
    const user = userEvent.setup();

    axiosAuth.post.mockRejectedValueOnce({
      response: { status: 502, data: { message: "Upstream provider timeout" } },
    });

    renderDomainTab("/profile?tab=Domain%20Management");

    await waitFor(() => {
      expect(portfolioApi.getMine).toHaveBeenCalled();
    });

    await user.type(screen.getByLabelText("Domain hostname"), "shop.example.test");
    await user.click(screen.getByRole("button", { name: "Add Domain" }));

    expect(
      await screen.findByText(/could not complete that request right now/i)
    ).toBeInTheDocument();
    expect(screen.queryByText("Upstream provider timeout")).not.toBeInTheDocument();
  });

  it("shows a notice when portfolio list fails to load", async () => {
    isByodAttachUiEnabled.mockReturnValue(true);
    portfolioApi.getMine.mockRejectedValueOnce(new Error("network"));

    renderDomainTab("/profile?tab=Domain%20Management");

    expect(
      await screen.findByText(/could not load your full portfolio list/i)
    ).toBeInTheDocument();
    expect(screen.getByLabelText("Portfolio")).toBeInTheDocument();
  });

  it("submits normalized hostname with portfolioId and shows accessible verify/remove names", async () => {
    isByodAttachUiEnabled.mockReturnValue(true);
    const user = userEvent.setup();

    axiosAuth.post.mockResolvedValueOnce({
      data: {
        domain: "shop.example.test",
        records: [],
      },
    });

    renderDomainTab(
      "/profile?tab=Domain%20Management&portfolioId=507f1f77bcf86cd799439099"
    );

    await waitFor(() => {
      expect(portfolioApi.getMine).toHaveBeenCalled();
    });

    const domainInput = await screen.findByLabelText("Domain hostname");
    await user.type(domainInput, "  Shop.Example.TEST. ");
    await user.click(screen.getByRole("button", { name: "Add Domain" }));

    await waitFor(() => {
      expect(axiosAuth.post).toHaveBeenCalledWith(
        expect.stringContaining("/api/domains/custom"),
        expect.objectContaining({
          domain: "shop.example.test",
          portfolioId: "507f1f77bcf86cd799439099",
        })
      );
    });

    expect(screen.getByRole("button", { name: "Verify demo.example.test" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Remove demo.example.test" })).toBeInTheDocument();
  });

  it("shows inline error when domain attach API fails", async () => {
    isByodAttachUiEnabled.mockReturnValue(true);
    const user = userEvent.setup();

    axiosAuth.post.mockRejectedValueOnce({
      response: { data: { error: "Domain already mapped" } },
    });

    renderDomainTab("/profile?tab=Domain%20Management");

    await waitFor(() => {
      expect(portfolioApi.getMine).toHaveBeenCalled();
    });

    await user.type(screen.getByLabelText("Domain hostname"), "shop.example.test");
    await user.click(screen.getByRole("button", { name: "Add Domain" }));

    expect(await screen.findByText("Domain already mapped")).toBeInTheDocument();
  });

  it("announces a successful portfolio attachment", async () => {
    isByodAttachUiEnabled.mockReturnValue(true);
    const user = userEvent.setup();

    axiosAuth.patch.mockResolvedValueOnce({
      data: { portfolioId: "507f1f77bcf86cd799439099" },
    });

    renderDomainTab("/profile?tab=Domain%20Management");

    await waitFor(() => {
      expect(screen.getByRole("link", { name: "demo.example.test" })).toBeInTheDocument();
    });

    await user.selectOptions(
      screen.getByLabelText("Portfolio for demo.example.test"),
      "507f1f77bcf86cd799439099"
    );

    expect(await screen.findByRole("status")).toHaveTextContent(/attached demo\.example\.test/i);
  });

  it("shows a dashboard link when no portfolios are available on a domain card", async () => {
    isByodAttachUiEnabled.mockReturnValue(true);
    const userWithoutPortfolios = {
      ...syntheticUser,
      portfolios: [],
    };
    portfolioApi.getMine.mockResolvedValueOnce({ data: { portfolios: [] } });

    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    mockDomainApis();

    render(
      <QueryClientProvider client={queryClient}>
        <AuthContext.Provider
          value={{
            user: userWithoutPortfolios,
            setUser: jest.fn(),
            token: "synthetic-token",
          }}
        >
          <MemoryRouter initialEntries={["/profile?tab=Domain%20Management"]}>
            <UserProfile />
          </MemoryRouter>
        </AuthContext.Provider>
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByRole("link", { name: "demo.example.test" })).toBeInTheDocument();
    });

    expect(screen.getByRole("link", { name: /go to dashboard/i })).toHaveAttribute("href", "/dashboard");
  });

  it("shows inline error when portfolio connect fails on an existing domain", async () => {
    isByodAttachUiEnabled.mockReturnValue(true);
    const user = userEvent.setup();

    axiosAuth.patch.mockRejectedValueOnce({
      response: { data: { message: "You do not own this portfolio" } },
    });

    renderDomainTab("/profile?tab=Domain%20Management");

    await waitFor(() => {
      expect(screen.getByRole("link", { name: "demo.example.test" })).toBeInTheDocument();
    });

    const domainPortfolioSelect = screen.getByLabelText("Portfolio for demo.example.test");
    await user.selectOptions(domainPortfolioSelect, "507f1f77bcf86cd799439099");

    expect(await screen.findByText("You do not own this portfolio")).toBeInTheDocument();
    expect(domainPortfolioSelect).toHaveValue("");
  });
});