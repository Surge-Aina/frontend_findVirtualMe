import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { isBusinessAdminShellVisible } from "@/shared/config/businessAdmin";
import {
  getBusinessAdminNavItems,
  getVisibleBusinessAdminNavItems,
} from "../registry";
import BusinessAdminCustomers from "../pages/BusinessAdminCustomers";
import BusinessAdminOrders from "../pages/BusinessAdminOrders";
import BusinessAdminOrderDetail from "../pages/BusinessAdminOrderDetail";
import BusinessAdminAccounting from "../pages/BusinessAdminAccounting";
import BusinessAdminIntegrations from "../pages/BusinessAdminIntegrations";
import BusinessAdminUsersRolesShared from "../pages/BusinessAdminUsersRolesShared";
import BusinessAdminUsersRoles from "../pages/BusinessAdminUsersRoles";
import BusinessAdminPlaceholder from "../pages/BusinessAdminPlaceholder";
import BusinessAdminModeSwitch from "../BusinessAdminModeSwitch";
import { AccountContext } from "@/shared/context/AccountContext";
import { AuthContext } from "@/shared/context/AuthContext";

jest.mock("@/shared/config/accountTeams", () => ({
  isAccountTeamsEnabled: jest.fn(() => true),
}));

jest.mock("@/shared/config/sharedAdminCustomers", () => ({
  isSharedAdminCustomersModuleEnabled: jest.fn(),
}));
jest.mock("@/shared/config/sharedAdminOrders", () => ({
  isSharedAdminOrdersModuleEnabled: jest.fn(),
}));
jest.mock("@/shared/config/sharedAdminAccounting", () => ({
  isSharedAdminAccountingModuleEnabled: jest.fn(),
}));
jest.mock("@/shared/config/sharedAdminIntegrations", () => ({
  isSharedAdminIntegrationsModuleEnabled: jest.fn(),
}));
jest.mock("@/shared/config/sharedAdminUsersRoles", () => ({
  isSharedAdminUsersRolesModuleEnabled: jest.fn(),
}));

jest.mock("@/shared/api/sharedAdminCustomersApi", () => ({
  sharedAdminCustomersApi: { list: jest.fn(), search: jest.fn() },
}));
jest.mock("@/shared/api/sharedAdminOrdersApi", () => ({
  sharedAdminOrdersApi: {
    list: jest.fn(),
    search: jest.fn(),
    get: jest.fn(),
    listPayments: jest.fn(),
    listNotes: jest.fn(),
    cancel: jest.fn(),
  },
}));
jest.mock("@/shared/api/sharedAdminAccountingApi", () => ({
  sharedAdminAccountingApi: {
    getSettings: jest.fn(),
    getPeriodLock: jest.fn(),
    listLedger: jest.fn(),
    listDocuments: jest.fn(),
    listPeriodHistory: jest.fn(),
    exportLedgerCsv: jest.fn(),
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
    listIntegrationLinks: jest.fn(),
  },
}));
jest.mock("@/shared/api/sharedAdminUsersRolesApi", () => ({
  sharedAdminUsersRolesApi: {
    getMyPermissions: jest.fn(),
    listMembers: jest.fn(),
    listInvites: jest.fn(),
    listMemberAudit: jest.fn(),
  },
}));
jest.mock("@/shared/api/accountsApi", () => ({
  accountsApi: { listMembers: jest.fn(() => Promise.resolve({ data: { members: [] } })) },
}));
jest.mock("../pages/BusinessAdminUsersRolesLegacy", () => ({
  __esModule: true,
  default: () => <div data-testid="users-roles-legacy">legacy</div>,
}));
jest.mock("@/features/developer/SecretRevealModal", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock("react-toastify", () => ({
  toast: { error: jest.fn(), success: jest.fn(), info: jest.fn() },
}));

const { isSharedAdminCustomersModuleEnabled } = require("@/shared/config/sharedAdminCustomers");
const { isSharedAdminOrdersModuleEnabled } = require("@/shared/config/sharedAdminOrders");
const { isSharedAdminAccountingModuleEnabled } = require("@/shared/config/sharedAdminAccounting");
const { isSharedAdminIntegrationsModuleEnabled: isIntegrationsEnabled } = require("@/shared/config/sharedAdminIntegrations");
const { isSharedAdminUsersRolesModuleEnabled: isUsersRolesEnabled } = require("@/shared/config/sharedAdminUsersRoles");
const { sharedAdminCustomersApi } = require("@/shared/api/sharedAdminCustomersApi");
const { sharedAdminOrdersApi } = require("@/shared/api/sharedAdminOrdersApi");
const { sharedAdminAccountingApi } = require("@/shared/api/sharedAdminAccountingApi");
const { sharedAdminIntegrationsApi } = require("@/shared/api/sharedAdminIntegrationsApi");
const { sharedAdminUsersRolesApi } = require("@/shared/api/sharedAdminUsersRolesApi");
const { accountsApi } = require("@/shared/api/accountsApi");

const { isBusinessAdminBuildEnabled } = jest.requireActual("@/shared/config/businessAdmin");
const { isSharedAdminIntegrationsModuleEnabled: realIntegrationsFlag } = jest.requireActual(
  "@/shared/config/sharedAdminIntegrations"
);

const MODULE_DISABLED = { response: { status: 503, data: { code: "module_disabled" } } };

const accountAdmin = {
  activeAccountId: "acc1",
  activeAccount: { id: "acc1", role: "account_admin" },
  accounts: [],
  setActiveAccountId: jest.fn(),
  refreshAccounts: jest.fn(),
  loading: false,
};
const editorAccount = {
  activeAccountId: "acc1",
  activeAccount: { id: "acc1", role: "editor" },
  accounts: [],
  setActiveAccountId: jest.fn(),
  refreshAccounts: jest.fn(),
  loading: false,
};
const authCustomer = { user: { id: "user1", role: "customer" }, token: "tok" };

const ALL_FLAGS_ON = {
  VITE_BUSINESS_ADMIN_ENABLED: "true",
  VITE_SHARED_ADMIN_CUSTOMERS_MODULE_ENABLED: "true",
  VITE_SHARED_ADMIN_ORDERS_MODULE_ENABLED: "true",
  VITE_SHARED_ADMIN_ACCOUNTING_MODULE_ENABLED: "true",
  VITE_SHARED_ADMIN_INTEGRATIONS_MODULE_ENABLED: "true",
  VITE_SHARED_ADMIN_USERS_ROLES_MODULE_ENABLED: "true",
};

function providers(ui, account = accountAdmin, auth = authCustomer) {
  return (
    <AuthContext.Provider value={auth}>
      <AccountContext.Provider value={account}>{ui}</AccountContext.Provider>
    </AuthContext.Provider>
  );
}

function useActualModuleFlagImplementations() {
  isSharedAdminCustomersModuleEnabled.mockImplementation(
    jest.requireActual("@/shared/config/sharedAdminCustomers").isSharedAdminCustomersModuleEnabled
  );
  isSharedAdminOrdersModuleEnabled.mockImplementation(
    jest.requireActual("@/shared/config/sharedAdminOrders").isSharedAdminOrdersModuleEnabled
  );
  isSharedAdminAccountingModuleEnabled.mockImplementation(
    jest.requireActual("@/shared/config/sharedAdminAccounting").isSharedAdminAccountingModuleEnabled
  );
  isIntegrationsEnabled.mockImplementation(
    jest.requireActual("@/shared/config/sharedAdminIntegrations").isSharedAdminIntegrationsModuleEnabled
  );
  isUsersRolesEnabled.mockImplementation(
    jest.requireActual("@/shared/config/sharedAdminUsersRoles").isSharedAdminUsersRolesModuleEnabled
  );
}

function enableAllModuleMocks() {
  isSharedAdminCustomersModuleEnabled.mockReturnValue(true);
  isSharedAdminOrdersModuleEnabled.mockReturnValue(true);
  isSharedAdminAccountingModuleEnabled.mockReturnValue(true);
  isIntegrationsEnabled.mockReturnValue(true);
  isUsersRolesEnabled.mockReturnValue(true);
}

describe("shared-admin flag-off, 503 fallback, and permissions matrix", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    sharedAdminUsersRolesApi.getMyPermissions.mockResolvedValue({
      data: { permissions: [] },
    });
    sharedAdminUsersRolesApi.listMembers.mockResolvedValue({
      data: { items: [{ id: "m1", name: "Pat Example", role: "viewer", status: "active" }], nextCursor: null },
    });
    sharedAdminUsersRolesApi.listInvites.mockResolvedValue({ data: { items: [] } });
    sharedAdminUsersRolesApi.listMemberAudit.mockResolvedValue({ data: { items: [] } });
    sharedAdminCustomersApi.list.mockResolvedValue({ data: { items: [] } });
    sharedAdminOrdersApi.list.mockResolvedValue({ data: { items: [] } });
    sharedAdminOrdersApi.get.mockResolvedValue({
      data: {
        id: "ord1",
        orderNumber: "ORD-1",
        status: "open",
        currency: "USD",
        lineItems: [],
        subtotalCents: 0,
        totalCents: 0,
        notes: [],
      },
    });
    sharedAdminOrdersApi.listPayments.mockResolvedValue({ data: { items: [] } });
    sharedAdminOrdersApi.listNotes.mockResolvedValue({ data: { items: [], nextCursor: null } });
    sharedAdminAccountingApi.getSettings.mockResolvedValue({ data: { timezone: "UTC" } });
    sharedAdminAccountingApi.getPeriodLock.mockResolvedValue({ data: {} });
    sharedAdminAccountingApi.listLedger.mockResolvedValue({ data: { items: [] } });
    sharedAdminAccountingApi.listDocuments.mockResolvedValue({ data: { items: [] } });
    sharedAdminAccountingApi.listPeriodHistory.mockResolvedValue({ data: { items: [] } });
    sharedAdminIntegrationsApi.getMyPermissions.mockResolvedValue({
      data: {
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
      },
    });
    sharedAdminIntegrationsApi.listIntegrations.mockResolvedValue({ data: { items: [], nextCursor: null } });
    sharedAdminIntegrationsApi.listPartnerKeys.mockResolvedValue({ data: { items: [], nextCursor: null } });
    sharedAdminIntegrationsApi.listWebhookEventTypes.mockResolvedValue({ data: { items: [] } });
    sharedAdminIntegrationsApi.listWebhookEndpoints.mockResolvedValue({ data: { items: [], nextCursor: null } });
    sharedAdminIntegrationsApi.listWebhookDeliveries.mockResolvedValue({ data: { items: [], nextCursor: null } });
    sharedAdminIntegrationsApi.listInboundEvents.mockResolvedValue({ data: { items: [], nextCursor: null } });
    sharedAdminIntegrationsApi.listIntegrationLinks.mockResolvedValue({ data: { items: [] } });
  });

  describe("flag-off safety (all five modules)", () => {
    beforeEach(() => {
      useActualModuleFlagImplementations();
    });

    it("keeps business-admin build flag off by default and gates integrations on business admin", () => {
      expect(isBusinessAdminBuildEnabled({})).toBe(false);
      expect(
        realIntegrationsFlag({
          VITE_BUSINESS_ADMIN_ENABLED: "false",
          VITE_SHARED_ADMIN_INTEGRATIONS_MODULE_ENABLED: "true",
        })
      ).toBe(false);
    });

    it("hides module nav for normal users when individual flags are off", () => {
      const navIds = getVisibleBusinessAdminNavItems({}, { user: { role: "account_admin" } }).map(
        (i) => i.id
      );
      expect(navIds).toEqual(["overview", "users"]);
      expect(getBusinessAdminNavItems(ALL_FLAGS_ON).map((i) => i.id)).toEqual(
        expect.arrayContaining(["customers", "orders", "accounting", "connected-apps"])
      );
    });

    it("renders Coming soon placeholder route copy for disabled integrations nav item", () => {
      render(<BusinessAdminPlaceholder title="Connected apps" />);
      expect(screen.getByText(/Coming soon/i)).toBeInTheDocument();
    });

    it.each([
      ["customers", isSharedAdminCustomersModuleEnabled, sharedAdminCustomersApi.list, BusinessAdminCustomers],
      ["orders", isSharedAdminOrdersModuleEnabled, sharedAdminOrdersApi.list, BusinessAdminOrders],
      ["accounting", isSharedAdminAccountingModuleEnabled, sharedAdminAccountingApi.getSettings, BusinessAdminAccounting],
      ["integrations", isIntegrationsEnabled, sharedAdminIntegrationsApi.listIntegrations, BusinessAdminIntegrations],
    ])("%s module flag off does not call module API", async (_name, flagMock, apiMethod, Page) => {
      enableAllModuleMocks();
      flagMock.mockReturnValue(false);
      if (_name === "integrations") {
        render(providers(<Page />));
        expect(screen.getByText(/Connected apps are disabled for this build/)).toBeInTheDocument();
        expect(apiMethod).not.toHaveBeenCalled();
        return;
      }
      if (_name === "accounting") {
        render(providers(<Page />));
        expect(screen.getByText(/Accounting is disabled/i)).toBeInTheDocument();
        expect(apiMethod).not.toHaveBeenCalled();
        return;
      }
      const { container } = render(
        providers(
          <MemoryRouter>
            <Page />
          </MemoryRouter>
        )
      );
      expect(container).toBeEmptyDOMElement();
      expect(apiMethod).not.toHaveBeenCalled();
    });

    it("uses legacy users UI without shared-admin API when users-roles module flag is off", () => {
      enableAllModuleMocks();
      isUsersRolesEnabled.mockReturnValue(false);
      render(
        providers(
          <MemoryRouter>
            <BusinessAdminUsersRoles />
          </MemoryRouter>
        )
      );
      expect(screen.getByTestId("users-roles-legacy")).toBeInTheDocument();
      expect(sharedAdminUsersRolesApi.listMembers).not.toHaveBeenCalled();
    });

    it("hides business admin mode switch when shell is not visible", () => {
      expect(isBusinessAdminShellVisible({ env: {}, user: authCustomer.user, activeAccount: null })).toBe(
        false
      );
      render(
        providers(
          <MemoryRouter>
            <BusinessAdminModeSwitch />
          </MemoryRouter>
        )
      );
      expect(screen.queryByRole("button", { name: /Business/i })).not.toBeInTheDocument();
    });
  });

  describe("503 module_disabled server handling", () => {
    it("customers shows disabled state without retry storms", async () => {
      enableAllModuleMocks();
      sharedAdminCustomersApi.list.mockRejectedValueOnce(MODULE_DISABLED);
      render(providers(<MemoryRouter><BusinessAdminCustomers /></MemoryRouter>));
      expect(await screen.findByRole("status")).toHaveTextContent(/Customers are disabled on the server/);
      expect(sharedAdminCustomersApi.list).toHaveBeenCalledTimes(1);
    });

    it("orders list shows disabled state without retry storms", async () => {
      enableAllModuleMocks();
      sharedAdminOrdersApi.list.mockRejectedValueOnce(MODULE_DISABLED);
      render(
        providers(
          <MemoryRouter initialEntries={["/admin/business/orders"]}>
            <BusinessAdminOrders />
          </MemoryRouter>
        )
      );
      expect(await screen.findByRole("status")).toHaveTextContent(/Orders are disabled on the server/);
      expect(sharedAdminOrdersApi.list).toHaveBeenCalledTimes(1);
    });

    it("accounting shows disabled state without retry storms", async () => {
      enableAllModuleMocks();
      sharedAdminAccountingApi.getSettings.mockRejectedValueOnce(MODULE_DISABLED);
      render(providers(<BusinessAdminAccounting />));
      expect(await screen.findByRole("status")).toHaveTextContent(/Accounting is disabled on the server/);
      expect(sharedAdminAccountingApi.getSettings).toHaveBeenCalledTimes(1);
    });

    it("integrations shows disabled state without retry storms", async () => {
      enableAllModuleMocks();
      sharedAdminIntegrationsApi.getMyPermissions.mockRejectedValueOnce(MODULE_DISABLED);
      render(providers(<BusinessAdminIntegrations />));
      expect(await screen.findByRole("status")).toHaveTextContent(/disabled on the server/);
      expect(sharedAdminIntegrationsApi.listIntegrations).not.toHaveBeenCalled();
    });

    it("users-roles shows disabled state without retry storms", async () => {
      enableAllModuleMocks();
      sharedAdminUsersRolesApi.getMyPermissions.mockRejectedValueOnce(MODULE_DISABLED);
      render(
        providers(
          <MemoryRouter>
            <BusinessAdminUsersRolesShared />
          </MemoryRouter>
        )
      );
      expect(await screen.findByRole("status")).toHaveTextContent(/Users and roles are disabled on the server/);
      expect(sharedAdminUsersRolesApi.listMembers).not.toHaveBeenCalled();
    });
  });

  describe("role permission matrix via /me/permissions", () => {
    beforeEach(() => {
      enableAllModuleMocks();
    });
    const ADMIN_ORDERS = {
      permissions: ["orders:read", "orders:create", "orders:update", "orders:cancel"],
    };
    const EDITOR_ORDERS = { permissions: ["orders:read", "orders:create", "orders:update"] };
    const VIEWER_ORDERS = { permissions: ["orders:read"] };

    const ADMIN_USERS = {
      permissions: [
        "members:read",
        "members:update_role",
        "members:remove",
        "members:invite",
        "invites:read",
        "invites:revoke",
        "members:audit",
      ],
    };
    const EDITOR_USERS = {
      permissions: ["members:read", "members:invite", "invites:read"],
    };
    const VIEWER_USERS = { permissions: ["members:read"] };

    const ADMIN_INTEGRATIONS = {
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
    const EDITOR_INTEGRATIONS = {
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
    const VIEWER_INTEGRATIONS = {
      permissions: ["integrations:read", "partner-keys:read", "webhooks:read", "events:read"],
    };

    it("orders: viewer read-only; editor no cancel; admin can cancel", async () => {
      isSharedAdminOrdersModuleEnabled.mockReturnValue(true);
      sharedAdminOrdersApi.list.mockResolvedValue({
        data: {
          items: [
            {
              id: "ord1",
              orderNumber: "ORD-9",
              status: "open",
              currency: "USD",
              totalCents: 1000,
            },
          ],
        },
      });
      sharedAdminUsersRolesApi.getMyPermissions.mockResolvedValue({ data: VIEWER_ORDERS });
      const viewerUi = providers(
        <MemoryRouter initialEntries={["/admin/business/orders"]}>
          <BusinessAdminOrders />
        </MemoryRouter>
      );
      const { unmount: unmountViewer } = render(viewerUi);
      await screen.findByText("ORD-9");
      expect(screen.queryByRole("button", { name: "Create order" })).not.toBeInTheDocument();
      unmountViewer();

      sharedAdminUsersRolesApi.getMyPermissions.mockResolvedValue({ data: EDITOR_ORDERS });
      sharedAdminOrdersApi.get.mockResolvedValue({
        data: {
          id: "ord1",
          orderNumber: "ORD-9",
          status: "open",
          currency: "USD",
          lineItems: [],
          subtotalCents: 0,
          totalCents: 0,
          notes: [],
        },
      });
      const { unmount } = render(
        providers(
          <MemoryRouter initialEntries={["/admin/business/orders/ord1"]}>
            <Routes>
              <Route path="/admin/business/orders/:orderId" element={<BusinessAdminOrderDetail />} />
            </Routes>
          </MemoryRouter>
        )
      );
      await screen.findByRole("heading", { name: /Order ORD-9/ });
      expect(screen.queryByRole("button", { name: "Cancel order" })).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Add note" })).toBeInTheDocument();
      unmount();

      sharedAdminUsersRolesApi.getMyPermissions.mockResolvedValue({ data: ADMIN_ORDERS });
      render(
        providers(
          <MemoryRouter initialEntries={["/admin/business/orders/ord1"]}>
            <Routes>
              <Route path="/admin/business/orders/:orderId" element={<BusinessAdminOrderDetail />} />
            </Routes>
          </MemoryRouter>
        )
      );
      expect(await screen.findByRole("button", { name: "Cancel order" })).toBeInTheDocument();
    });

    it("users-roles: viewer read-only; editor can invite; admin sees audit tab", async () => {
      const user = userEvent.setup();
      isUsersRolesEnabled.mockReturnValue(true);
      sharedAdminUsersRolesApi.getMyPermissions.mockResolvedValue({ data: VIEWER_USERS });
      const { unmount: unmountViewer } = render(
        providers(
          <MemoryRouter>
            <BusinessAdminUsersRolesShared />
          </MemoryRouter>
        )
      );
      await screen.findByText("Pat Example");
      expect(screen.queryByRole("button", { name: /create invite/i })).not.toBeInTheDocument();
      expect(screen.queryByRole("button", { name: /history/i })).not.toBeInTheDocument();
      unmountViewer();

      sharedAdminUsersRolesApi.getMyPermissions.mockResolvedValue({ data: EDITOR_USERS });
      const { unmount } = render(
        providers(
          <MemoryRouter>
            <BusinessAdminUsersRolesShared />
          </MemoryRouter>
        )
      );
      await screen.findByText("Pat Example");
      await user.click(screen.getByRole("button", { name: /invites/i }));
      expect(screen.getByRole("button", { name: /create invite/i })).toBeInTheDocument();
      expect(screen.queryByRole("button", { name: /history/i })).not.toBeInTheDocument();
      unmount();

      sharedAdminUsersRolesApi.getMyPermissions.mockResolvedValue({ data: ADMIN_USERS });
      render(
        providers(
          <MemoryRouter>
            <BusinessAdminUsersRolesShared />
          </MemoryRouter>
        )
      );
      await screen.findByText("Pat Example");
      expect(screen.getByRole("button", { name: /history/i })).toBeInTheDocument();
    });

    it("accounting: editor can view ledger; export requires accounting:export", async () => {
      isSharedAdminAccountingModuleEnabled.mockReturnValue(true);
      sharedAdminAccountingApi.listLedger.mockResolvedValue({
        data: { items: [{ id: "l1", type: "charge", orderNumber: "1", amount: 100, currency: "USD" }] },
      });
      sharedAdminUsersRolesApi.getMyPermissions.mockResolvedValue({
        data: { permissions: ["accounting:read"] },
      });
      const { unmount: unmountEditor } = render(providers(<BusinessAdminAccounting />, editorAccount));
      await screen.findByText(/100 USD/);
      expect(screen.queryByRole("button", { name: /export csv/i })).not.toBeInTheDocument();
      unmountEditor();

      sharedAdminUsersRolesApi.getMyPermissions.mockResolvedValue({
        data: { permissions: ["accounting:read", "accounting:export"] },
      });
      render(providers(<BusinessAdminAccounting />));
      expect(await screen.findByRole("button", { name: /export csv/i })).toBeInTheDocument();
    });

    it("integrations: viewer read-only; editor cannot revoke; admin can revoke", async () => {
      const user = userEvent.setup();
      isIntegrationsEnabled.mockReturnValue(true);
      sharedAdminIntegrationsApi.getMyPermissions.mockReset();
      sharedAdminIntegrationsApi.listIntegrations.mockResolvedValue({
        data: {
          items: [{ id: "int1", provider: "acme", externalRef: "default", status: "connected", keyLast4: "1234" }],
          nextCursor: null,
        },
      });
      sharedAdminIntegrationsApi.listPartnerKeys.mockResolvedValue({
        data: {
          items: [{ id: "k1", name: "CI", keyPrefix: "pk_", keyLast4: "abcd", revokedAt: null }],
          nextCursor: null,
        },
      });

      sharedAdminIntegrationsApi.getMyPermissions.mockResolvedValue({ data: VIEWER_INTEGRATIONS });
      const { unmount: unmountViewer } = render(providers(<BusinessAdminIntegrations />));
      await waitFor(() => expect(sharedAdminIntegrationsApi.getMyPermissions).toHaveBeenCalled());
      await screen.findByText(/acme \/ default/);
      expect(screen.queryByRole("button", { name: "Connect" })).not.toBeInTheDocument();
      unmountViewer();

      sharedAdminIntegrationsApi.getMyPermissions.mockResolvedValue({ data: EDITOR_INTEGRATIONS });
      const { unmount } = render(providers(<BusinessAdminIntegrations />));
      await waitFor(() => expect(screen.getByRole("button", { name: "Connected apps" })).toBeInTheDocument());
      await user.click(screen.getByRole("button", { name: "Partner API keys" }));
      await screen.findByText("CI");
      expect(screen.queryByRole("button", { name: "Revoke" })).not.toBeInTheDocument();
      unmount();

      sharedAdminIntegrationsApi.getMyPermissions.mockResolvedValue({ data: ADMIN_INTEGRATIONS });
      render(providers(<BusinessAdminIntegrations />));
      await waitFor(() => expect(screen.getByRole("button", { name: "Connected apps" })).toBeInTheDocument());
      await user.click(screen.getByRole("button", { name: "Partner API keys" }));
      expect(await screen.findByRole("button", { name: "Revoke" })).toBeInTheDocument();
    });
  });
});