import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import BusinessAdminUsersRoles from "../pages/BusinessAdminUsersRoles";
import { AuthContext } from "@/shared/context/AuthContext";
import { AccountContext } from "@/shared/context/AccountContext";

jest.mock("@/shared/config/accountTeams", () => ({
  isAccountTeamsEnabled: () => true,
}));

jest.mock("@/shared/api/accountsApi", () => ({
  accountsApi: {
    listMembers: jest.fn(() =>
      Promise.resolve({
        data: {
          members: [
            {
              id: "m1",
              email: "editor@example.test",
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
    expect(await screen.findByText("editor@example.test")).toBeInTheDocument();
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
});