import React from "react";
import { renderHook } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { BusinessAdminAppRoutes } from "../BusinessAdminRoutes";
import { BUSINESS_ADMIN_BASE_PATH, getBusinessAdminNavItems } from "../registry";
import { AuthContext } from "@/shared/context/AuthContext";
import { AccountContext } from "@/shared/context/AccountContext";

jest.mock("@/shared/config/businessAdmin", () => ({
  isBusinessAdminShellVisible: jest.fn(),
}));

const { isBusinessAdminShellVisible } = require("@/shared/config/businessAdmin");

const authValue = {
  user: { _id: "u1", role: "customer" },
  token: "tok",
  loading: false,
  login: jest.fn(),
  logout: jest.fn(),
  refreshUser: jest.fn(),
};

const accountValue = {
  accounts: [],
  activeAccountId: "acc1",
  activeAccount: { id: "acc1", features: { adminShell: true } },
  setActiveAccountId: jest.fn(),
  refreshAccounts: jest.fn(),
  loading: false,
};

function runRoutes() {
  const wrapper = ({ children }) => (
    <AuthContext.Provider value={authValue}>
      <AccountContext.Provider value={accountValue}>
        <MemoryRouter>{children}</MemoryRouter>
      </AccountContext.Provider>
    </AuthContext.Provider>
  );
  return renderHook(() => BusinessAdminAppRoutes(), { wrapper }).result.current;
}

describe("BusinessAdminAppRoutes", () => {
  it("returns null when the shell is hidden", () => {
    isBusinessAdminShellVisible.mockReturnValue(false);
    expect(runRoutes()).toBeNull();
  });

  it("returns a route tree when the shell is visible", () => {
    isBusinessAdminShellVisible.mockReturnValue(true);
    const tree = runRoutes();
    expect(tree).not.toBeNull();
    expect(tree.props.path).toBe(BUSINESS_ADMIN_BASE_PATH);
    expect(getBusinessAdminNavItems().some((item) => item.id === "users")).toBe(true);
  });
});