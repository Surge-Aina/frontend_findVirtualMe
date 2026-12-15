import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { toast } from "react-toastify";
import BusinessAdminOverview from "../pages/BusinessAdminOverview";
import { AccountContext } from "@/shared/context/AccountContext";
import { AuthContext } from "@/shared/context/AuthContext";

jest.mock("@/shared/config/accountTeams", () => ({
  isAccountTeamsEnabled: () => true,
}));

jest.mock("@/shared/api/accountsApi", () => ({
  accountsApi: {
    update: jest.fn(),
  },
}));

jest.mock("react-toastify", () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
  },
}));

const { accountsApi } = require("@/shared/api/accountsApi");

function renderOverview({ account, user, refreshAccounts = jest.fn() }) {
  return render(
    <AuthContext.Provider value={{ user }}>
      <AccountContext.Provider
        value={{
          accounts: account ? [account] : [],
          activeAccount: account,
          activeAccountId: account?.id,
          loading: false,
          refreshAccounts,
        }}
      >
        <BusinessAdminOverview />
      </AccountContext.Provider>
    </AuthContext.Provider>
  );
}

describe("BusinessAdminOverview workspace settings", () => {
  it("does not list module tiles when shared-admin flags are off", () => {
    renderOverview({
      account: { id: "acc-1", name: "Crumb HQ", role: "editor" },
      user: { role: "customer", email: "you@example.test" },
    });
    expect(screen.queryByText("Modules")).not.toBeInTheDocument();
    expect(screen.queryByText(/Coming soon/i)).not.toBeInTheDocument();
  });

  it("shows module shortcuts for super_admin with off labels when flags are off", () => {
    renderOverview({
      account: { id: "acc-1", name: "Crumb HQ", role: "account_admin" },
      user: { role: "super_admin", email: "super@example.test" },
    });
    expect(screen.getByText("Modules")).toBeInTheDocument();
    expect(screen.getByText("Customers (off)")).toBeInTheDocument();
    expect(screen.getByText("Orders (off)")).toBeInTheDocument();
  });
  beforeEach(() => {
    accountsApi.update.mockReset();
    toast.success.mockReset();
  });

  it("lets account admins rename the workspace", async () => {
    const user = userEvent.setup();
    const refreshAccounts = jest.fn().mockResolvedValue(undefined);
    accountsApi.update.mockResolvedValue({});
    renderOverview({
      account: { id: "acc-1", name: "Workspace", role: "account_admin" },
      user: { businessName: "North Crumb Bakery" },
      refreshAccounts,
    });

    const input = screen.getByPlaceholderText("North Crumb Bakery");
    await user.clear(input);
    await user.type(input, "Crumb HQ");
    await user.click(screen.getByRole("button", { name: /save name/i }));

    await waitFor(() => {
      expect(accountsApi.update).toHaveBeenCalledWith("acc-1", { name: "Crumb HQ" });
      expect(refreshAccounts).toHaveBeenCalled();
      expect(toast.success).toHaveBeenCalledWith("Workspace name updated");
    });
  });
});