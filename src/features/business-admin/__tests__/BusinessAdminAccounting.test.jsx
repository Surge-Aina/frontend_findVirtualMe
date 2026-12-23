import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import BusinessAdminAccounting from "../pages/BusinessAdminAccounting";
import { sharedAdminAccountingApi } from "@/shared/api/sharedAdminAccountingApi";
import { sharedAdminUsersRolesApi } from "@/shared/api/sharedAdminUsersRolesApi";
import { AccountContext } from "@/shared/context/AccountContext";
import { AuthContext } from "@/shared/context/AuthContext";

jest.mock("@/shared/config/accountTeams", () => ({
  isAccountTeamsEnabled: () => true,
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

describe("BusinessAdminAccounting ledger currency", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    sharedAdminUsersRolesApi.getMyPermissions.mockResolvedValue({
      data: { permissions: ["accounting:read", "accounting:export"] },
    });
    sharedAdminAccountingApi.getSettings.mockResolvedValue({
      data: { timezone: "UTC" },
    });
    sharedAdminAccountingApi.getPeriodLock.mockResolvedValue({
      data: { closedThrough: "2026-11-30" },
    });
    sharedAdminAccountingApi.listLedger.mockResolvedValue({
      data: { items: [{ id: "l1", type: "charge", orderNumber: "1001", amount: 59000, currency: "INR" }] },
    });
    sharedAdminAccountingApi.listDocuments.mockResolvedValue({ data: { items: [] } });
    sharedAdminAccountingApi.listPeriodHistory.mockResolvedValue({ data: { items: [] } });
    sharedAdminAccountingApi.exportLedgerCsv.mockResolvedValue({ data: "id,currency\n" });
  });

  it("passes currency filter to ledger list and csv export", async () => {
    const user = userEvent.setup();
    render(
      <AuthContext.Provider value={authValue}>
        <AccountContext.Provider value={accountValue}>
          <BusinessAdminAccounting />
        </AccountContext.Provider>
      </AuthContext.Provider>
    );
    await screen.findByText(/59000 INR/);
    await user.selectOptions(screen.getByLabelText(/currency/i), "INR");
    await waitFor(() => {
      expect(sharedAdminAccountingApi.listLedger).toHaveBeenCalledWith("acc1", {
        limit: 25,
        currency: "INR",
      });
    });
    await user.click(screen.getByRole("button", { name: /export csv/i }));
    await waitFor(() => {
      expect(sharedAdminAccountingApi.exportLedgerCsv).toHaveBeenCalledWith("acc1", {
        currency: "INR",
      });
    });
  });

  it("hides export when accounting:export is not granted", async () => {
    sharedAdminUsersRolesApi.getMyPermissions.mockResolvedValue({
      data: { permissions: ["accounting:read"] },
    });
    render(
      <AuthContext.Provider value={authValue}>
        <AccountContext.Provider value={accountValue}>
          <BusinessAdminAccounting />
        </AccountContext.Provider>
      </AuthContext.Provider>
    );
    await screen.findByText(/59000 INR/);
    expect(screen.queryByRole("button", { name: /export csv/i })).not.toBeInTheDocument();
  });
});