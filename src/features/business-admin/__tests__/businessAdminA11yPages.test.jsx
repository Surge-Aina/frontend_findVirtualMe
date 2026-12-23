import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import BusinessAdminCustomers from "../pages/BusinessAdminCustomers";
import BusinessAdminOrders from "../pages/BusinessAdminOrders";
import BusinessAdminIntegrations from "../pages/BusinessAdminIntegrations";
import { AccountContext } from "@/shared/context/AccountContext";
import { AuthContext } from "@/shared/context/AuthContext";
import { sharedAdminIntegrationsApi } from "@/shared/api/sharedAdminIntegrationsApi";

jest.mock("@/shared/config/businessAdminA11y", () => ({
  isBusinessAdminA11yEnabled: jest.fn(),
  businessAdminTableHeaderProps: jest.fn(),
}));

jest.mock("@/shared/config/sharedAdminCustomers", () => ({
  isSharedAdminCustomersModuleEnabled: jest.fn(() => true),
}));
jest.mock("@/shared/config/sharedAdminOrders", () => ({
  isSharedAdminOrdersModuleEnabled: jest.fn(() => true),
}));
jest.mock("@/shared/config/sharedAdminIntegrations", () => ({
  isSharedAdminIntegrationsModuleEnabled: jest.fn(() => true),
}));
jest.mock("@/shared/config/accountTeams", () => ({
  isAccountTeamsEnabled: jest.fn(() => true),
}));

jest.mock("@/shared/api/sharedAdminCustomersApi", () => ({
  sharedAdminCustomersApi: {
    list: jest.fn(),
    search: jest.fn(),
  },
}));

jest.mock("@/shared/api/sharedAdminOrdersApi", () => ({
  sharedAdminOrdersApi: {
    list: jest.fn(),
    search: jest.fn(),
  },
}));

jest.mock("@/shared/api/sharedAdminUsersRolesApi", () => ({
  sharedAdminUsersRolesApi: {
    getMyPermissions: jest.fn(() => Promise.resolve({ data: { permissions: ["orders:read"] } })),
  },
}));

jest.mock("@/shared/api/sharedAdminIntegrationsApi", () => ({
  sharedAdminIntegrationsApi: {
    getMyPermissions: jest.fn(),
    listIntegrations: jest.fn(),
    listPartnerKeys: jest.fn(),
    listWebhookEventTypes: jest.fn(),
    listWebhookEndpoints: jest.fn(),
    listWebhookDeliveries: jest.fn(),
    listInboundEvents: jest.fn(),
  },
}));

jest.mock("@/shared/api/accountsApi", () => ({
  accountsApi: { listPortfolios: jest.fn().mockResolvedValue({ data: { portfolios: [] } }) },
}));

jest.mock("@/features/developer/SecretRevealModal", () => ({
  __esModule: true,
  default: () => null,
}));

const { isBusinessAdminA11yEnabled, businessAdminTableHeaderProps } = require("@/shared/config/businessAdminA11y");
const { sharedAdminCustomersApi } = require("@/shared/api/sharedAdminCustomersApi");
const { sharedAdminOrdersApi } = require("@/shared/api/sharedAdminOrdersApi");

const accountValue = {
  activeAccountId: "acc1",
  activeAccount: { id: "acc1" },
};

const sampleCustomer = {
  id: "c1",
  firstName: "Ada",
  lastName: "Example",
  email: "ada@example.test",
  company: "Acme",
  status: "active",
};

const sampleOrder = {
  id: "o1",
  orderNumber: "ORD-1",
  status: "open",
  totalCents: 1000,
  currency: "USD",
};

const INTEGRATION_ADMIN_PERMS = {
  permissions: [
    "integrations:read",
    "integrations:write",
    "partner-keys:read",
    "webhooks:read",
    "events:read",
  ],
};

beforeEach(() => {
  jest.clearAllMocks();
  isBusinessAdminA11yEnabled.mockReturnValue(false);
  businessAdminTableHeaderProps.mockReturnValue({});
  sharedAdminCustomersApi.list.mockResolvedValue({ data: { items: [sampleCustomer] } });
  sharedAdminCustomersApi.search.mockResolvedValue({ data: { items: [] } });
  sharedAdminOrdersApi.list.mockResolvedValue({ data: { items: [sampleOrder] } });
  sharedAdminOrdersApi.search.mockResolvedValue({ data: { items: [] } });
  sharedAdminIntegrationsApi.getMyPermissions.mockResolvedValue({ data: INTEGRATION_ADMIN_PERMS });
  sharedAdminIntegrationsApi.listIntegrations.mockResolvedValue({
    data: { items: [{ id: "int1", provider: "acme", externalRef: "default", status: "connected", keyLast4: "1234" }], nextCursor: null },
  });
  sharedAdminIntegrationsApi.listPartnerKeys.mockResolvedValue({
    data: { items: [{ id: "k1", name: "CI", keyPrefix: "pk_", keyLast4: "abcd", revokedAt: null }], nextCursor: null },
  });
  sharedAdminIntegrationsApi.listWebhookEventTypes.mockResolvedValue({ data: { items: [] } });
  sharedAdminIntegrationsApi.listWebhookEndpoints.mockResolvedValue({ data: { items: [] } });
  sharedAdminIntegrationsApi.listWebhookDeliveries.mockResolvedValue({
    data: {
      items: [
        { id: "d1", eventType: "webhook.test", status: "delivered", attemptCount: 1, lastLatencyMs: 12 },
      ],
      nextCursor: null,
    },
  });
  sharedAdminIntegrationsApi.listInboundEvents.mockResolvedValue({ data: { items: [], nextCursor: null } });
});

describe("business-admin a11y flag OFF DOM parity", () => {
  beforeEach(() => {
    isBusinessAdminA11yEnabled.mockReturnValue(false);
    businessAdminTableHeaderProps.mockReturnValue({});
  });

  it("Customers: no scope, Reset filters, or live region", async () => {
    render(
      <AccountContext.Provider value={accountValue}>
        <MemoryRouter>
          <BusinessAdminCustomers />
        </MemoryRouter>
      </AccountContext.Provider>
    );
    await waitFor(() => expect(screen.getByText("Ada Example")).toBeInTheDocument());
    expect(screen.queryByRole("button", { name: /reset filters/i })).not.toBeInTheDocument();
    expect(document.querySelector('[aria-live="polite"]')).not.toBeInTheDocument();
    document.querySelectorAll("th").forEach((th) => expect(th).not.toHaveAttribute("scope"));
  });

  it("Orders: legacy empty copy when list is empty", async () => {
    sharedAdminOrdersApi.list.mockResolvedValueOnce({ data: { items: [] } });
    render(
      <AuthContext.Provider value={{ user: { id: "u1" } }}>
        <AccountContext.Provider value={accountValue}>
          <MemoryRouter>
            <BusinessAdminOrders />
          </MemoryRouter>
        </AccountContext.Provider>
      </AuthContext.Provider>
    );
    expect(await screen.findByText("No orders yet.")).toBeInTheDocument();
    expect(screen.queryByText("No matching results")).not.toBeInTheDocument();
  });

  it("Integrations partner keys table: no scope on headers", async () => {
    render(
      <AccountContext.Provider value={accountValue}>
        <BusinessAdminIntegrations />
      </AccountContext.Provider>
    );
    await waitFor(() => expect(screen.getByRole("button", { name: "Partner API keys" })).toBeInTheDocument());
    await userEvent.click(screen.getByRole("button", { name: "Partner API keys" }));
    await waitFor(() => expect(screen.getByText("CI")).toBeInTheDocument());
    await waitFor(() => expect(screen.getAllByRole("columnheader").length).toBeGreaterThan(0));
    screen.getAllByRole("columnheader").forEach((th) => expect(th).not.toHaveAttribute("scope"));
  });
});

describe("business-admin a11y flag ON", () => {
  beforeEach(() => {
    isBusinessAdminA11yEnabled.mockReturnValue(true);
    businessAdminTableHeaderProps.mockReturnValue({ scope: "col" });
  });

  it("Customers: scope on all column headers", async () => {
    render(
      <AccountContext.Provider value={accountValue}>
        <MemoryRouter>
          <BusinessAdminCustomers />
        </MemoryRouter>
      </AccountContext.Provider>
    );
    await waitFor(() => expect(screen.getByText("Ada Example")).toBeInTheDocument());
    const headers = screen.getAllByRole("columnheader");
    expect(headers.length).toBe(4);
    headers.forEach((th) => expect(th).toHaveAttribute("scope", "col"));
  });

  it("Customers: filtered empty state, reset, and live region", async () => {
    const user = userEvent.setup();
    render(
      <AccountContext.Provider value={accountValue}>
        <MemoryRouter>
          <BusinessAdminCustomers />
        </MemoryRouter>
      </AccountContext.Provider>
    );
    await waitFor(() => expect(screen.getByText("Ada Example")).toBeInTheDocument());

    const search = screen.getByRole("searchbox");
    await user.type(search, "zzz");
    await waitFor(() => expect(sharedAdminCustomersApi.search).toHaveBeenCalled());

    expect(await screen.findByText("No matching results")).toBeInTheDocument();
    const live = document.querySelector('[aria-live="polite"]');
    expect(live).toHaveAttribute("aria-atomic", "true");
    await waitFor(() => expect(live).toHaveTextContent(/0 customers/));

    await user.click(screen.getByRole("button", { name: /reset filters/i }));
    expect(search).toHaveValue("");
    expect(search).toHaveFocus();
    await waitFor(() => expect(sharedAdminCustomersApi.list).toHaveBeenCalled());
  });

  it("Orders: scope on headers and filtered empty state", async () => {
    const user = userEvent.setup();
    render(
      <AuthContext.Provider value={{ user: { id: "u1" } }}>
        <AccountContext.Provider value={accountValue}>
          <MemoryRouter>
            <BusinessAdminOrders />
          </MemoryRouter>
        </AccountContext.Provider>
      </AuthContext.Provider>
    );
    await waitFor(() => expect(screen.getByText("ORD-1")).toBeInTheDocument());
    screen.getAllByRole("columnheader").forEach((th) => expect(th).toHaveAttribute("scope", "col"));

    const search = screen.getByRole("searchbox");
    await user.type(search, "nomatch");
    expect(await screen.findByText("No matching results")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /reset filters/i }));
    expect(search).toHaveFocus();
  });

  it("Integrations deliveries tab: scope on all column headers", async () => {
    render(
      <AccountContext.Provider value={accountValue}>
        <BusinessAdminIntegrations />
      </AccountContext.Provider>
    );
    await waitFor(() => expect(screen.getByRole("button", { name: "Deliveries" })).toBeInTheDocument());
    await userEvent.click(screen.getByRole("button", { name: "Deliveries" }));
    await waitFor(() => expect(screen.getByText("webhook.test")).toBeInTheDocument());
    screen.getAllByRole("columnheader").forEach((th) => expect(th).toHaveAttribute("scope", "col"));
  });
});