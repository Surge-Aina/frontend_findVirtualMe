import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import UserProfile from "@/features/profile/UserProfile/UserProfile";
import { AuthContext } from "@/shared/context/AuthContext";
import axiosAuth from "@/shared/api/axiosAuth";
import {
  clearDomainDnsHints,
  persistDomainDnsHint,
  readDomainDnsHints,
} from "../domainDnsGuidance";
import { DnsRecordsTable } from "../customDomainUi";

jest.mock("@/shared/config/byodAttachUi", () => ({
  isByodAttachUiEnabled: jest.fn(() => false),
}));

jest.mock("@/shared/config/domainManagementRecovery", () => ({
  isDomainManagementRecoveryEnabled: jest.fn(() => false),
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

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => jest.fn(),
}));

jest.mock("@/features/profile/UserProfile/ManageBillingComponent", () => () => null);
jest.mock("@/features/profile/UserProfile/PortfolioBranding", () => () => null);
jest.mock("@/features/profile/UserProfile/QRWidgetSettings", () => () => null);
jest.mock("@/features/profile/UserProfile/PrivacyPolicy", () => () => null);
jest.mock("@/features/profile/UserProfile/TermsOfService", () => () => null);

const { isDomainManagementRecoveryEnabled } = require("@/shared/config/domainManagementRecovery");
const { isByodAttachUiEnabled } = require("@/shared/config/byodAttachUi");

const syntheticUser = {
  _id: "user-recovery-test",
  email: "owner@example.test",
  token: "synthetic-token",
  portfolios: [
    {
      portfolioId: "507f1f77bcf86cd799439099",
      portfolioType: "agent",
    },
  ],
};

function renderDomainTab() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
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

describe("domainManagementRecovery", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    clearDomainDnsHints();
    isByodAttachUiEnabled.mockReturnValue(false);
    isDomainManagementRecoveryEnabled.mockReturnValue(false);
    axiosAuth.get.mockImplementation((url) => {
      if (url === "/api/domains/router") {
        return Promise.resolve({ data: [] });
      }
      if (String(url).includes("/api/domains/myDomains")) {
        return Promise.resolve({ data: { domains: [] } });
      }
      if (url === "/api/vouchers/my") {
        return Promise.resolve({ data: [] });
      }
      return Promise.resolve({ data: {} });
    });
  });

  describe.each([
    ["unset", false],
    ["false", false],
    ["TRUE", false],
  ])("parity flag %s", (_label, enabled) => {
    beforeEach(() => {
      isDomainManagementRecoveryEnabled.mockReturnValue(enabled);
    });

    it("shows the standard empty state after a successful load", async () => {
      renderDomainTab();
      await waitFor(() => {
        expect(screen.getByText("No domains added yet")).toBeInTheDocument();
      });
      expect(screen.queryByRole("button", { name: "Retry loading domains" })).not.toBeInTheDocument();
    });

    it("does not add recovery-only Verify button classes when flag is off", async () => {
      axiosAuth.get.mockImplementation((url) => {
        if (url === "/api/domains/router") {
          return Promise.resolve({
            data: [
              {
                _id: "d-parity",
                domain: "parity-verify.example.test",
                createdAt: "2025-06-01T12:00:00.000Z",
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

      renderDomainTab();
      await waitFor(() => {
        expect(screen.getByRole("link", { name: "parity-verify.example.test" })).toBeInTheDocument();
      });
      const verifyBtn = screen.getByRole("button", { name: "Verify" });
      expect(verifyBtn.className).not.toMatch(/disabled:opacity-60/);
      expect(verifyBtn.className).not.toMatch(/disabled:cursor-not-allowed/);
    });
  });

  describe("flag on", () => {
    beforeEach(() => {
      isDomainManagementRecoveryEnabled.mockReturnValue(true);
    });

    it("shows retry UI when the initial domain load fails", async () => {
      axiosAuth.get.mockImplementation((url) => {
        if (url === "/api/domains/router") {
          return Promise.reject(new Error("network"));
        }
        if (url === "/api/vouchers/my") {
          return Promise.resolve({ data: [] });
        }
        return Promise.resolve({ data: {} });
      });

      renderDomainTab();
      await waitFor(() => {
        expect(screen.getByRole("alert")).toHaveTextContent(/could not load your domains/i);
      });
      expect(screen.getByRole("button", { name: "Retry loading domains" })).toBeInTheDocument();
      expect(screen.queryByText("No domains added yet")).not.toBeInTheDocument();
    });

    it("keeps loaded domains visible when a reload fails", async () => {
      let routerCalls = 0;
      axiosAuth.get.mockImplementation((url) => {
        if (url === "/api/domains/router") {
          routerCalls += 1;
          if (routerCalls === 1) {
            return Promise.resolve({
              data: [
                {
                  _id: "d-keep",
                  domain: "keep-on-reload.example.test",
                  createdAt: "2025-06-01T12:00:00.000Z",
                },
              ],
            });
          }
          return Promise.reject(new Error("network"));
        }
        if (String(url).includes("/api/domains/myDomains")) {
          return Promise.resolve({ data: { domains: [] } });
        }
        if (url === "/api/vouchers/my") {
          return Promise.resolve({ data: [] });
        }
        return Promise.resolve({ data: {} });
      });
      axiosAuth.post.mockResolvedValue({
        status: 200,
        data: { message: "verified" },
      });

      const user = userEvent.setup();
      renderDomainTab();
      await waitFor(() => {
        expect(screen.getByRole("link", { name: "keep-on-reload.example.test" })).toBeInTheDocument();
      });
      await user.click(screen.getByRole("button", { name: "Verify keep-on-reload.example.test" }));
      await waitFor(() => {
        expect(screen.getByRole("alert")).toHaveTextContent(/could not load your domains/i);
      });
      expect(screen.getByRole("link", { name: "keep-on-reload.example.test" })).toBeInTheDocument();
    });

    it("prefers exact apex metadata over normalized www fallbacks", async () => {
      axiosAuth.get.mockImplementation((url) => {
        if (url === "/api/domains/router") {
          return Promise.resolve({
            data: [
              {
                _id: "d-apex",
                domain: "apex-meta.example.test",
                createdAt: "2025-06-01T12:00:00.000Z",
                status: "pending_verification",
              },
            ],
          });
        }
        if (String(url).includes("/api/domains/myDomains")) {
          return Promise.resolve({
            data: {
              domains: [
                {
                  domain: "apex-meta.example.test",
                  status: "pending_verification",
                },
                {
                  domain: "www.apex-meta.example.test",
                  status: "active",
                },
              ],
            },
          });
        }
        if (url === "/api/vouchers/my") {
          return Promise.resolve({ data: [] });
        }
        return Promise.resolve({ data: {} });
      });

      renderDomainTab();
      await waitFor(() => {
        expect(screen.getByTestId("domain-stored-status")).toHaveTextContent("Pending");
      });
    });

    it("shows Active status from stored domain metadata", async () => {
      axiosAuth.get.mockImplementation((url) => {
        if (url === "/api/domains/router") {
          return Promise.resolve({
            data: [
              {
                _id: "d1",
                domain: "active.example.test",
                createdAt: "2025-06-01T12:00:00.000Z",
                status: "active",
              },
            ],
          });
        }
        if (String(url).includes("/api/domains/myDomains")) {
          return Promise.resolve({
            data: {
              domains: [{ domain: "active.example.test", status: "active" }],
            },
          });
        }
        if (url === "/api/vouchers/my") {
          return Promise.resolve({ data: [] });
        }
        return Promise.resolve({ data: {} });
      });

      renderDomainTab();
      await waitFor(() => {
        expect(screen.getByTestId("domain-stored-status")).toHaveTextContent("Active");
      });
    });

    it("dedupes verify requests for the same domain", async () => {
      let verifyCalls = 0;
      axiosAuth.get.mockImplementation((url) => {
        if (url === "/api/domains/router") {
          return Promise.resolve({
            data: [
              {
                _id: "d1",
                domain: "verify.example.test",
                createdAt: "2025-06-01T12:00:00.000Z",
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
      axiosAuth.post.mockImplementation(() => {
        verifyCalls += 1;
        return new Promise(() => {});
      });

      renderDomainTab();
      await waitFor(() => {
        expect(screen.getByRole("button", { name: "Verify verify.example.test" })).toBeInTheDocument();
      });

      const user = userEvent.setup();
      const verifyBtn = screen.getByRole("button", { name: "Verify verify.example.test" });
      await user.click(verifyBtn);
      await user.click(verifyBtn);
      expect(verifyCalls).toBe(1);
    });

    it("normalizes www DNS hints to apex keys", () => {
      persistDomainDnsHint("www.portfolio.example.test", {
        provider: "cloudflare",
        records: [{ type: "TXT", host: "@", value: "token" }],
      });
      const hints = readDomainDnsHints();
      expect(hints["portfolio.example.test"]).toBeDefined();
      expect(hints["portfolio.example.test"].records[0].value).toBe("token");
    });

    it("gives copy buttons distinct accessible names in recovery DNS table", () => {
      render(
        <DnsRecordsTable
          recoveryEnabled
          records={[{ type: "CNAME", host: "www.demo.example.test", value: "target.example.test" }]}
        />
      );
      expect(
        screen.getByRole("button", { name: "Copy name for CNAME www.demo.example.test" })
      ).toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "Copy value for CNAME www.demo.example.test" })
      ).toBeInTheDocument();
    });
  });
});