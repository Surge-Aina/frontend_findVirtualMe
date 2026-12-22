import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { toast } from "react-toastify";
import BusinessAdminUsersRoles from "../pages/BusinessAdminUsersRoles";
import { accountsApi } from "@/shared/api/accountsApi";
import { AuthContext } from "@/shared/context/AuthContext";
import { AccountContext } from "@/shared/context/AccountContext";

jest.mock("@/shared/config/accountTeams", () => ({
  isAccountTeamsEnabled: () => true,
}));

jest.mock("@/shared/config/sharedAdminUsersRoles", () => ({
  isSharedAdminUsersRolesModuleEnabled: () => false,
}));

jest.mock("react-toastify", () => ({
  toast: { error: jest.fn(), success: jest.fn() },
}));

jest.mock("@/shared/api/accountsApi", () => ({
  accountsApi: {
    listMembers: jest.fn(() =>
      Promise.resolve({
        data: {
          members: [
            {
              id: "m1",
              name: "Editor Example",
              role: "editor",
              status: "active",
            },
          ],
        },
      })
    ),
    addMember: jest.fn(),
    updateMember: jest.fn(),
    removeMember: jest.fn(),
  },
}));

const baseAccount = {
  accounts: [{ id: "acc1", name: "Workspace", role: "editor" }],
  activeAccountId: "acc1",
  activeAccount: { id: "acc1", name: "Workspace", role: "editor" },
  setActiveAccountId: jest.fn(),
  refreshAccounts: jest.fn(),
  loading: false,
};

const authValue = {
  user: { _id: "u1", role: "customer" },
  token: "tok",
  login: jest.fn(),
  logout: jest.fn(),
  refreshUser: jest.fn(),
};

describe("BusinessAdminUsersRoles role gating", () => {
  it("shows read-only members for editors", async () => {
    render(
      <AuthContext.Provider value={authValue}>
        <AccountContext.Provider value={baseAccount}>
          <MemoryRouter>
            <BusinessAdminUsersRoles />
          </MemoryRouter>
        </AccountContext.Provider>
      </AuthContext.Provider>
    );
    expect(await screen.findByText(/read-only member list/i)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Add$/i })).not.toBeInTheDocument();
    expect(await screen.findByText("Editor Example")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /remove/i })).not.toBeInTheDocument();
  });

  it("shows invite controls for account admins", async () => {
    const adminAccount = {
      ...baseAccount,
      activeAccount: { id: "acc1", name: "Workspace", role: "account_admin" },
    };
    render(
      <AuthContext.Provider value={authValue}>
        <AccountContext.Provider value={adminAccount}>
          <MemoryRouter>
            <BusinessAdminUsersRoles />
          </MemoryRouter>
        </AccountContext.Provider>
      </AuthContext.Provider>
    );
    await waitFor(() => {
      expect(screen.getByRole("button", { name: /^Add$/i })).toBeInTheDocument();
    });
    expect(screen.getByRole("button", { name: /remove/i })).toBeInTheDocument();
  });

  it("toasts success when an admin removes a member", async () => {
    const user = userEvent.setup();
    accountsApi.removeMember.mockResolvedValueOnce({ data: { success: true } });
    accountsApi.listMembers.mockResolvedValueOnce({
      data: { members: [{ id: "m2", name: "Gone", role: "viewer", status: "active" }] },
    });
    const adminAccount = {
      ...baseAccount,
      activeAccount: { id: "acc1", name: "Workspace", role: "account_admin" },
    };
    render(
      <AuthContext.Provider value={authValue}>
        <AccountContext.Provider value={adminAccount}>
          <MemoryRouter>
            <BusinessAdminUsersRoles />
          </MemoryRouter>
        </AccountContext.Provider>
      </AuthContext.Provider>
    );
    await user.click(await screen.findByRole("button", { name: /remove/i }));
    await waitFor(() => {
      expect(accountsApi.removeMember).toHaveBeenCalled();
    });
    expect(toast.success).toHaveBeenCalledWith("Member removed");
  });

  it("shows a friendly message on 403 without a toast", async () => {
    accountsApi.listMembers.mockRejectedValueOnce({
      response: { status: 403, data: { error: "Forbidden" } },
    });

    render(
      <AuthContext.Provider value={authValue}>
        <AccountContext.Provider value={baseAccount}>
          <MemoryRouter>
            <BusinessAdminUsersRoles />
          </MemoryRouter>
        </AccountContext.Provider>
      </AuthContext.Provider>
    );

    const message = await screen.findByRole("alert");
    expect(message).toHaveTextContent(/don't have permission to view team members/i);
    expect(toast.error).not.toHaveBeenCalled();
  });
});