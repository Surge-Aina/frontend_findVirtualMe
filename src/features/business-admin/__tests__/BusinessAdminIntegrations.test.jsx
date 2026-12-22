import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AccountContext } from "@/shared/context/AccountContext";
import BusinessAdminIntegrations from "../pages/BusinessAdminIntegrations";
import { sharedAdminIntegrationsApi } from "@/shared/api/sharedAdminIntegrationsApi";

jest.mock("@/shared/config/sharedAdminIntegrations", () => ({
  isSharedAdminIntegrationsModuleEnabled: jest.fn(),
}));

jest.mock("@/shared/config/accountTeams", () => ({
  isAccountTeamsEnabled: jest.fn(() => true),
}));

jest.mock("@/shared/api/sharedAdminIntegrationsApi", () => ({
  sharedAdminIntegrationsApi: {
    getMyPermissions: jest.fn(),
    listIntegrations: jest.fn(),
    createIntegration: jest.fn(),
    testIntegration: jest.fn(),
    disconnectIntegration: jest.fn(),
    listIntegrationLinks: jest.fn(),
    listPartnerKeys: jest.fn(),
    createPartnerKey: jest.fn(),
    revokePartnerKey: jest.fn(),
    listWebhookEventTypes: jest.fn(),
    listWebhookEndpoints: jest.fn(),
    createWebhookEndpoint: jest.fn(),
    updateWebhookEndpoint: jest.fn(),
    deleteWebhookEndpoint: jest.fn(),
    testWebhookEndpoint: jest.fn(),
    rotateWebhookSecret: jest.fn(),
    listWebhookDeliveries: jest.fn(),
    getWebhookDelivery: jest.fn(),
    redeliverWebhook: jest.fn(),
    listInboundEvents: jest.fn(),
    getInboundEvent: jest.fn(),
  },
}));

jest.mock("@/shared/api/accountsApi", () => ({
  accountsApi: { listPortfolios: jest.fn().mockResolvedValue({ data: { portfolios: [] } }) },
}));

jest.mock("@/features/developer/SecretRevealModal", () => ({
  __esModule: true,
  default: ({ secret }) => <div data-testid="secret-modal">{secret}</div>,
}));

const { isSharedAdminIntegrationsModuleEnabled } = require("@/shared/config/sharedAdminIntegrations");

const ADMIN_PERMS = {
  permissions: [
    "integrations:read",
    "integrations:write",
    "integrations:delete",
    "partner-keys:read",
    "partner-keys:write",
    "partner-keys:delete",
    "webhooks:read",
    "webhooks:write",
    "webhooks:delete",
    "events:read",
  ],
};

const EDITOR_PERMS = {
  permissions: [
    "integrations:read",
    "integrations:write",
    "partner-keys:read",
    "partner-keys:write",
    "webhooks:read",
    "webhooks:write",
    "events:read",
  ],
};

const VIEWER_PERMS = {
  permissions: ["integrations:read", "partner-keys:read", "webhooks:read", "events:read"],
};

async function waitForAdminShell() {
  await waitFor(() => expect(sharedAdminIntegrationsApi.getMyPermissions).toHaveBeenCalled());
  await waitFor(() =>
    expect(screen.getByRole("button", { name: "Connected apps" })).toBeInTheDocument()
  );
}

function renderPage() {
  return render(
    <AccountContext.Provider
      value={{
        activeAccountId: "acc1",
        activeAccount: { id: "acc1" },
        accounts: [],
        setActiveAccountId: jest.fn(),
        refreshAccounts: jest.fn(),
        loading: false,
      }}
    >
      <BusinessAdminIntegrations />
    </AccountContext.Provider>
  );
}

beforeEach(() => {
  jest.clearAllMocks();
  isSharedAdminIntegrationsModuleEnabled.mockReturnValue(true);
  sharedAdminIntegrationsApi.getMyPermissions.mockResolvedValue({ data: ADMIN_PERMS });
  sharedAdminIntegrationsApi.listIntegrations.mockResolvedValue({
    data: { items: [{ id: "int1", provider: "acme", externalRef: "default", status: "connected", keyLast4: "1234" }], nextCursor: null },
  });
  sharedAdminIntegrationsApi.listPartnerKeys.mockResolvedValue({
    data: { items: [{ id: "k1", name: "CI", keyPrefix: "pk_live_", keyLast4: "abcd", revokedAt: null }], nextCursor: null },
  });
  sharedAdminIntegrationsApi.listWebhookEventTypes.mockResolvedValue({
    data: { items: [{ type: "integration.connected", description: "Connected" }] },
  });
  sharedAdminIntegrationsApi.listWebhookEndpoints.mockResolvedValue({
    data: {
      items: [
        {
          id: "ep1",
          url: "https://hooks.example.test/h",
          events: ["integration.connected"],
          enabled: true,
          secretRotatedAt: null,
          previousSecretExpiresAt: null,
        },
      ],
      nextCursor: null,
    },
  });
  sharedAdminIntegrationsApi.listWebhookDeliveries.mockResolvedValue({
    data: {
      items: [
        {
          id: "d1",
          eventType: "webhook.test",
          status: "delivered",
          attemptCount: 1,
          lastLatencyMs: 42,
        },
      ],
      nextCursor: "cursor-2",
    },
  });
  sharedAdminIntegrationsApi.getWebhookDelivery.mockResolvedValue({
    data: {
      id: "d1",
      status: "delivered",
      endpointUrl: "https://hooks.example.test/h",
      payload: { type: "webhook.test" },
      attempts: [
        {
          id: "att1",
          attemptNumber: 1,
          trigger: "initial",
          outcome: "delivered",
          attemptedAt: "2026-01-01T12:00:00.000Z",
        },
      ],
    },
  });
  sharedAdminIntegrationsApi.listInboundEvents.mockResolvedValue({
    data: {
      items: [{ provider: "acme", eventId: "evt1", type: "ping", receivedAt: "2026-01-01T00:00:00.000Z" }],
      nextCursor: null,
    },
  });
  sharedAdminIntegrationsApi.listIntegrationLinks.mockResolvedValue({ data: { items: [] } });
});

describe("BusinessAdminIntegrations", () => {
  it("shows module off message when build flag is off", () => {
    isSharedAdminIntegrationsModuleEnabled.mockReturnValue(false);
    renderPage();
    expect(screen.getByText(/Connected apps are disabled for this build/)).toBeInTheDocument();
  });

  it("shows server module_disabled state", async () => {
    sharedAdminIntegrationsApi.getMyPermissions.mockRejectedValueOnce({
      response: { status: 503, data: { code: "module_disabled" } },
    });
    renderPage();
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent(/disabled on the server/));
  });

  it("handles integration test 501 as not available", async () => {
    const user = userEvent.setup();
    sharedAdminIntegrationsApi.testIntegration.mockRejectedValueOnce({
      response: { status: 501, data: { code: "not_implemented" } },
    });
    renderPage();
    await waitForAdminShell();
    await waitFor(() => expect(screen.getByText(/acme \/ default/)).toBeInTheDocument());
    await user.click(screen.getByRole("button", { name: "Test" }));
    await waitFor(() => expect(sharedAdminIntegrationsApi.testIntegration).toHaveBeenCalledWith("acc1", "int1"));
  });

  it("gates delete for editor on partner keys", async () => {
    const user = userEvent.setup();
    sharedAdminIntegrationsApi.getMyPermissions.mockResolvedValue({ data: EDITOR_PERMS });
    renderPage();
    await waitForAdminShell();
    await user.click(screen.getByRole("button", { name: "Partner API keys" }));
    await waitFor(() => expect(screen.getByText("CI")).toBeInTheDocument());
    expect(screen.queryByRole("button", { name: "Revoke" })).not.toBeInTheDocument();
  });

  it("viewer does not see connect or create controls", async () => {
    const user = userEvent.setup();
    sharedAdminIntegrationsApi.getMyPermissions.mockResolvedValue({ data: VIEWER_PERMS });
    renderPage();
    await waitForAdminShell();
    await waitFor(() => expect(screen.getByText(/acme \/ default/)).toBeInTheDocument());
    expect(screen.queryByRole("button", { name: "Connect" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Partner API keys" }));
    expect(screen.queryByRole("button", { name: "Create key" })).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Webhook endpoints" }));
    expect(screen.queryByRole("button", { name: "Create endpoint" })).not.toBeInTheDocument();
  });

  it("loads more deliveries with cursor", async () => {
    const user = userEvent.setup();
    renderPage();
    await waitForAdminShell();
    await user.click(screen.getByRole("button", { name: "Deliveries" }));
    await waitFor(() => expect(screen.getByText("webhook.test")).toBeInTheDocument());
    sharedAdminIntegrationsApi.listWebhookDeliveries.mockResolvedValueOnce({
      data: { items: [{ id: "d2", eventType: "order.created", status: "pending", attemptCount: 0, lastLatencyMs: null }], nextCursor: null },
    });
    await user.click(screen.getByRole("button", { name: "Load more" }));
    await waitFor(() =>
      expect(sharedAdminIntegrationsApi.listWebhookDeliveries).toHaveBeenLastCalledWith("acc1", {
        limit: 25,
        cursor: "cursor-2",
      })
    );
  });

  it("shows delivery detail and redeliver for admin", async () => {
    const user = userEvent.setup();
    renderPage();
    await waitForAdminShell();
    await user.click(screen.getByRole("button", { name: "Deliveries" }));
    await waitFor(() => expect(screen.getByText("webhook.test")).toBeInTheDocument());
    await user.click(screen.getByText("webhook.test"));
    await waitFor(() => expect(screen.getByText(/Attempts \(oldest first\)/)).toBeInTheDocument());
    await waitFor(() => expect(screen.getByText(/2026/)).toBeInTheDocument());
    await user.click(screen.getByRole("button", { name: "Redeliver" }));
    await waitFor(() => expect(sharedAdminIntegrationsApi.redeliverWebhook).toHaveBeenCalledWith("acc1", "d1"));
  });

  it("maps endpoint_disabled on webhook test", async () => {
    const user = userEvent.setup();
    sharedAdminIntegrationsApi.testWebhookEndpoint.mockRejectedValueOnce({
      response: { status: 409, data: { code: "endpoint_disabled" } },
    });
    renderPage();
    await waitForAdminShell();
    await user.click(screen.getByRole("button", { name: "Webhook endpoints" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Send test event" })).toBeInTheDocument());
    await user.click(screen.getByRole("button", { name: "Send test event" }));
    await waitFor(() => expect(sharedAdminIntegrationsApi.testWebhookEndpoint).toHaveBeenCalled());
  });

  it("shows inbound detail", async () => {
    const user = userEvent.setup();
    sharedAdminIntegrationsApi.getInboundEvent.mockResolvedValueOnce({
      data: { provider: "acme", eventId: "evt1", type: "ping", payload: { ok: true } },
    });
    renderPage();
    await waitForAdminShell();
    await user.click(screen.getByRole("button", { name: "Inbound events" }));
    await waitFor(() => expect(screen.getByText(/ping/)).toBeInTheDocument());
    const list = screen.getByRole("button", { name: /acme/ });
    await user.click(list);
    await waitFor(() => expect(sharedAdminIntegrationsApi.getInboundEvent).toHaveBeenCalledWith("acc1", "acme", "evt1"));
  });

  it("reveals signing secret on webhook create", async () => {
    const user = userEvent.setup();
    sharedAdminIntegrationsApi.createWebhookEndpoint.mockResolvedValueOnce({
      data: { signingSecret: "whsec_example_test_only", endpoint: { id: "ep2" } },
    });
    renderPage();
    await waitForAdminShell();
    await user.click(screen.getByRole("button", { name: "Webhook endpoints" }));
    await user.click(screen.getByRole("button", { name: "Create endpoint" }));
    await waitFor(() => expect(screen.getByTestId("secret-modal")).toHaveTextContent("whsec_example_test_only"));
  });

  it("lists all five tabs for admin", async () => {
    renderPage();
    await waitForAdminShell();
    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Connected apps" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Partner API keys" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Webhook endpoints" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Deliveries" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Inbound events" })).toBeInTheDocument();
    });
  });
});