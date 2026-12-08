import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import BusinessAdminModeSwitch from "../BusinessAdminModeSwitch";
import { AuthContext } from "@/shared/context/AuthContext";
import { AccountContext } from "@/shared/context/AccountContext";

jest.mock("@/shared/config/businessAdmin", () => ({
  isBusinessAdminShellVisible: jest.fn(),
}));

const { isBusinessAdminShellVisible } = require("@/shared/config/businessAdmin");

const authValue = {
  user: { _id: "u1", role: "customer", email: "cust@example.test" },
  token: "tok",
  loading: false,
  login: jest.fn(),
  logout: jest.fn(),
  refreshUser: jest.fn(),
};

const accountValue = {
  accounts: [],
  activeAccountId: "acc1",
  activeAccount: { id: "acc1", name: "Workspace", features: { adminShell: true } },
  setActiveAccountId: jest.fn(),
  refreshAccounts: jest.fn(),
  loading: false,
};

describe("BusinessAdminModeSwitch", () => {
  beforeEach(() => {
    isBusinessAdminShellVisible.mockReset();
  });

  it("renders nothing when the shell is hidden", () => {
    isBusinessAdminShellVisible.mockReturnValue(false);
    const { container } = render(
      <AuthContext.Provider value={authValue}>
        <AccountContext.Provider value={accountValue}>
          <MemoryRouter>
            <BusinessAdminModeSwitch />
          </MemoryRouter>
        </AccountContext.Provider>
      </AuthContext.Provider>
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("shows Website and Business admin tabs when the shell is visible", () => {
    isBusinessAdminShellVisible.mockReturnValue(true);
    render(
      <AuthContext.Provider value={authValue}>
        <AccountContext.Provider value={accountValue}>
          <MemoryRouter initialEntries={["/dashboard"]}>
            <BusinessAdminModeSwitch />
          </MemoryRouter>
        </AccountContext.Provider>
      </AuthContext.Provider>
    );
    expect(screen.getByRole("tab", { name: /website/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /business admin/i })).toBeInTheDocument();
  });

  it("hides the mode switch for super_admin when the allow-list is empty", () => {
    isBusinessAdminShellVisible.mockReturnValue(false);
    const superAuth = {
      ...authValue,
      user: { _id: "sa1", role: "super_admin", email: "super@example.test" },
    };
    const emptyAllowAccount = {
      ...accountValue,
      activeAccount: { id: "acc1", name: "Workspace", features: { adminShell: false } },
    };
    const { container } = render(
      <AuthContext.Provider value={superAuth}>
        <AccountContext.Provider value={emptyAllowAccount}>
          <MemoryRouter>
            <BusinessAdminModeSwitch />
          </MemoryRouter>
        </AccountContext.Provider>
      </AuthContext.Provider>
    );
    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByRole("tablist", { name: /dashboard mode/i })).not.toBeInTheDocument();
  });

  it("hides the mode switch for super_admin even when shell visibility is true", () => {
    isBusinessAdminShellVisible.mockReturnValue(true);
    const superAuth = {
      ...authValue,
      user: { _id: "sa1", role: "super_admin", email: "super@example.test" },
    };
    const { container } = render(
      <AuthContext.Provider value={superAuth}>
        <AccountContext.Provider value={accountValue}>
          <MemoryRouter>
            <BusinessAdminModeSwitch />
          </MemoryRouter>
        </AccountContext.Provider>
      </AuthContext.Provider>
    );
    expect(container).toBeEmptyDOMElement();
  });
});