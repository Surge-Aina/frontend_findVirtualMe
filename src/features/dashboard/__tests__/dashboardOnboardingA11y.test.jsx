import React from "react";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { toast } from "react-toastify";
import Dashboard from "../Dashboard";
import { AuthContext } from "@/shared/context/AuthContext";
import { AccountContext } from "@/shared/context/AccountContext";
import { portfolioApi } from "@/shared/api/portfolioApi.js";

jest.mock("@/shared/config/accountTeams", () => ({
  isAccountTeamsEnabled: () => false,
}));

const mockIsDashboardOnboardingA11yEnabled = jest.fn(() => false);
jest.mock("@/shared/config/dashboardOnboardingA11y", () => ({
  isDashboardOnboardingA11yEnabled: (...args) => mockIsDashboardOnboardingA11yEnabled(...args),
}));

const mockNavigate = jest.fn();
const mockHandleCardClick = jest.fn();

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
}));

jest.mock("@/shared/api/portfolioApi.js", () => ({
  portfolioApi: {
    listPublic: jest.fn(() => Promise.resolve({ data: { portfolios: [] } })),
    getMine: jest.fn(() => Promise.resolve({ data: { portfolios: [] } })),
    listAdmin: jest.fn(() =>
      Promise.resolve({
        data: { portfolios: [], total: 0, totalPages: 1, page: 1 },
      })
    ),
    toggleVisibility: jest.fn(),
    delete: jest.fn(),
  },
}));

jest.mock("@/shared/utils/useHandleCardClick", () => ({
  useHandleCardClick: () => ({ handleCardClick: mockHandleCardClick }),
  getPortfolioCardPath: (p) => `/portfolios/view/${p._id}`,
}));

jest.mock("react-toastify", () => ({
  toast: { error: jest.fn(), success: jest.fn() },
}));

const defaultAccountContext = {
  accounts: [],
  activeAccountId: null,
  activeAccount: null,
  setActiveAccountId: jest.fn(),
  refreshAccounts: jest.fn(),
  loading: false,
};

const authLoggedIn = {
  user: { _id: "u1", email: "owner@example.test" },
  token: "t",
  refreshUser: jest.fn(),
  login: jest.fn(),
  logout: jest.fn(),
};

function renderDashboard() {
  return render(
    <AuthContext.Provider value={authLoggedIn}>
      <AccountContext.Provider value={defaultAccountContext}>
        <MemoryRouter>
          <Dashboard />
        </MemoryRouter>
      </AccountContext.Provider>
    </AuthContext.Provider>
  );
}

describe("dashboard onboarding a11y", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockIsDashboardOnboardingA11yEnabled.mockReturnValue(false);
    portfolioApi.getMine.mockResolvedValue({ data: { portfolios: [] } });
    portfolioApi.listPublic.mockResolvedValue({ data: { portfolios: [] } });
      portfolioApi.toggleVisibility.mockImplementation(
        () =>
          new Promise((resolve) => {
            setTimeout(() => resolve({ data: { success: true, visibility: "public" } }), 50);
          })
      );
  });

  describe("flag off parity", () => {
    it.each([
      ["unset", false],
      ["false string", false],
      ["TRUE string", false],
    ])("does not show first-run empty state when flag is %s", async (_label, flagValue) => {
      mockIsDashboardOnboardingA11yEnabled.mockReturnValue(flagValue);
      renderDashboard();
      await waitFor(() => expect(portfolioApi.getMine).toHaveBeenCalled());
      expect(screen.queryByText(/Your free plan includes one portfolio/i)).not.toBeInTheDocument();
      expect(screen.queryByRole("status", { name: /loading your portfolios/i })).not.toBeInTheDocument();
    });
  });

  describe("flag on", () => {
    beforeEach(() => {
      mockIsDashboardOnboardingA11yEnabled.mockReturnValue(true);
    });

    it("shows first-run guidance only after a successful empty load", async () => {
      renderDashboard();
      expect(screen.queryByText(/Your free plan includes one portfolio/i)).not.toBeInTheDocument();
      await waitFor(() => {
        expect(screen.getByText(/Your free plan includes one portfolio/i)).toBeInTheDocument();
      });
      expect(screen.getByRole("link", { name: /Connect an AI assistant/i })).toHaveAttribute(
        "href",
        "/developers/connect-ai"
      );
    });

    it("does not show empty state while loading", async () => {
      let resolveMine;
      portfolioApi.getMine.mockImplementation(
        () =>
          new Promise((resolve) => {
            resolveMine = () => resolve({ data: { portfolios: [] } });
          })
      );
      renderDashboard();
      expect(screen.getByRole("status")).toHaveTextContent(/Loading your portfolios/i);
      expect(screen.queryByText(/Your free plan includes one portfolio/i)).not.toBeInTheDocument();
      resolveMine();
      await waitFor(() => expect(screen.getByText(/Your free plan includes one portfolio/i)).toBeInTheDocument());
    });

    it("shows load error without empty state and Retry reloads", async () => {
      portfolioApi.getMine.mockRejectedValueOnce(new Error("network"));
      renderDashboard();
      await waitFor(() => expect(screen.getByRole("alert")).toBeInTheDocument());
      expect(screen.queryByText(/Your free plan includes one portfolio/i)).not.toBeInTheDocument();

      portfolioApi.getMine.mockResolvedValueOnce({ data: { portfolios: [] } });
      fireEvent.click(screen.getByRole("button", { name: "Retry" }));
      await waitFor(() => expect(screen.getByText(/Your free plan includes one portfolio/i)).toBeInTheDocument());
    });

    it("sends one visibility request for two immediate toggle clicks", async () => {
      const portfolio = {
        _id: "p1",
        title: "Alpha Site",
        template: "agent",
        visibility: "private",
      };
      portfolioApi.getMine.mockResolvedValue({ data: { portfolios: [portfolio] } });
      renderDashboard();
      await waitFor(() => expect(screen.getByRole("switch")).toBeInTheDocument());

      const toggle = screen.getByRole("switch", { name: /private visibility for portfolio Alpha Site/i });
      fireEvent.click(toggle);
      fireEvent.click(toggle);
      await waitFor(() => expect(portfolioApi.toggleVisibility).toHaveBeenCalledTimes(1));
    });

    it("toggles visibility from the keyboard with Space", async () => {
      const portfolio = {
        _id: "p1",
        title: "Alpha Site",
        template: "agent",
        visibility: "private",
      };
      portfolioApi.getMine.mockResolvedValue({ data: { portfolios: [portfolio] } });
      renderDashboard();
      await waitFor(() => expect(screen.getByRole("switch")).toBeInTheDocument());
      const toggle = screen.getByRole("switch", { name: /private visibility for portfolio Alpha Site/i });
      toggle.focus();
      await userEvent.keyboard(" ");
      await waitFor(() => expect(portfolioApi.toggleVisibility).toHaveBeenCalledTimes(1));
    });

    it("gives Edit, Delete and Domain distinct names and avoids opening the card", async () => {
      const portfolios = [
        { _id: "p1", title: "Alpha Site", template: "agent", visibility: "private" },
        { _id: "p2", title: "Beta Site", template: "agent", visibility: "private" },
      ];
      portfolioApi.getMine.mockResolvedValue({ data: { portfolios } });
      renderDashboard();
      await waitFor(() => expect(screen.getByRole("link", { name: "Alpha Site" })).toBeInTheDocument());

      await userEvent.click(screen.getByRole("button", { name: "Edit Alpha Site" }));
      expect(mockHandleCardClick).not.toHaveBeenCalled();
      expect(mockNavigate).toHaveBeenCalledWith("/portfolios/view/p1/edit");

      mockNavigate.mockClear();
      await userEvent.click(screen.getByRole("button", { name: "Delete Beta Site" }));
      expect(mockHandleCardClick).not.toHaveBeenCalled();

      const domainLink = screen.getByRole("link", { name: "Domain Alpha Site" });
      expect(domainLink).toHaveAttribute("href", "/profile?tab=Domain%20Management&portfolioId=p1");
    });
  });
});