import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import BusinessAdminAccounting from "../pages/BusinessAdminAccounting";
import { sharedAdminAccountingApi } from "@/shared/api/sharedAdminAccountingApi";
import { sharedAdminUsersRolesApi } from "@/shared/api/sharedAdminUsersRolesApi";
import { AccountContext } from "@/shared/context/AccountContext";
import { AuthContext } from "@/shared/context/AuthContext";

jest.mock("@/shared/config/accountTeams", () => ({
  isAccountTeamsEnabled: () => true,
}));

const mockV2Enabled = jest.fn(() => false);
jest.mock("@/shared/config/sharedAdminAccountingV2", () => ({
  isSharedAdminAccountingV2Enabled: (...args) => mockV2Enabled(...args),
}));

jest.mock("@/shared/config/sharedAdminAccounting", () => ({
  isSharedAdminAccountingModuleEnabled: () => true,
}));

jest.mock("@/shared/api/sharedAdminUsersRolesApi", () => ({
  sharedAdminUsersRolesApi: {
    getMyPermissions: jest.fn(),
  },
}));

jest.mock("@/shared/api/sharedAdminAccountingApi", () => ({
  sharedAdminAccountingApi: {
    getSettings: jest.fn(),
    getPeriodLock: jest.fn(),
    listLedger: jest.fn(),
    listDocuments: jest.fn(),
    listPeriodHistory: jest.fn(),
    updateSettings: jest.fn(),
    setPeriodLock: jest.fn(),
    exportLedgerCsv: jest.fn(),
    getPeriodSummary: jest.fn(),
    exportAccountingCsvV2: jest.fn(),
  },
}));

const accountValue = {
  activeAccountId: "acc1",
  activeAccount: { id: "acc1", role: "account_admin" },
};

const authValue = {
  user: { role: "customer" },
};

function renderPage() {
  return render(
    <AuthContext.Provider value={authValue}>
      <AccountContext.Provider value={accountValue}>
        <BusinessAdminAccounting />
      </AccountContext.Provider>
    </AuthContext.Provider>
  );
}

describe("BusinessAdminAccounting v2 flag", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockV2Enabled.mockReturnValue(false);
    sharedAdminUsersRolesApi.getMyPermissions.mockResolvedValue({
      data: { permissions: ["accounting:read", "accounting:export"] },
    });
    sharedAdminAccountingApi.getSettings.mockResolvedValue({ data: { timezone: "UTC" } });
    sharedAdminAccountingApi.getPeriodLock.mockResolvedValue({ data: {} });
    sharedAdminAccountingApi.listLedger.mockResolvedValue({
      data: { items: [{ id: "l1", type: "charge", orderNumber: "1001", amount: 100, currency: "USD" }] },
    });
    sharedAdminAccountingApi.listDocuments.mockResolvedValue({ data: { items: [] } });
    sharedAdminAccountingApi.listPeriodHistory.mockResolvedValue({ data: { items: [] } });
    sharedAdminAccountingApi.getPeriodSummary.mockResolvedValue({
      data: { currencies: [{ currency: "USD", grossSales: 1, netRevenue: 1, taxCollected: 0, received: 1, transactionCount: 1 }] },
    });
  });

  it("does not call v2 APIs when flag is off", async () => {
    renderPage();
    await screen.findByText(/100 USD/);
    expect(sharedAdminAccountingApi.getPeriodSummary).not.toHaveBeenCalled();
    expect(screen.queryByRole("heading", { name: /period & tax summary/i })).not.toBeInTheDocument();
  });

  it("renders v2 section and fetches period summary when flag is on", async () => {
    mockV2Enabled.mockReturnValue(true);
    renderPage();
    await screen.findByRole("heading", { name: /period & tax summary/i });
    await waitFor(() => {
      expect(sharedAdminAccountingApi.getPeriodSummary).toHaveBeenCalledWith(
        "acc1",
        expect.objectContaining({ from: expect.any(String), to: expect.any(String) })
      );
    });
  });
});