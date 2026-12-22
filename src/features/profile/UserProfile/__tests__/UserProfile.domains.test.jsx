import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import UserProfile from "../UserProfile";
import { AuthContext } from "@/shared/context/AuthContext";
import axiosAuth from "@/shared/api/axiosAuth";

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

const syntheticUser = {
  _id: "user-domains-test",
  email: "owner@example.test",
  name: "Domain Owner",
  token: "synthetic-token",
  portfolios: [
    {
      _id: "portfolio-ref-1",
      portfolioId: "507f1f77bcf86cd799439099",
      portfolioType: "healthcare",
    },
  ],
};

function renderDomainTab({ voucherPayload = [] } = {}) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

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
      return Promise.resolve({ data: voucherPayload });
    }
    return Promise.resolve({ data: {} });
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <AuthContext.Provider
        value={{
          user: syntheticUser,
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
}

describe("UserProfile Domain Management tab", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders DomainCard and portfolio select when the user has domains and portfolios", async () => {
    renderDomainTab();

    await waitFor(() => {
      expect(screen.getByRole("link", { name: "demo.example.test" })).toBeInTheDocument();
    });

    expect(screen.getByRole("combobox")).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "healthcare" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Verify" })).toBeInTheDocument();
  });

  it("does not crash when /api/vouchers/my returns a non-array body", async () => {
    renderDomainTab({ voucherPayload: { items: [] } });

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "Domain Management" })).toBeInTheDocument();
    });

    await waitFor(() => {
      expect(screen.getByRole("link", { name: "demo.example.test" })).toBeInTheDocument();
    });
  });
});