import React from "react";
import { renderHook } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { BusinessAdminAppRoutes } from "../BusinessAdminRoutes";
import { BUSINESS_ADMIN_BASE_PATH, getBusinessAdminNavItems } from "../registry";
import { AuthContext } from "@/shared/context/AuthContext";
import { AccountContext } from "@/shared/context/AccountContext";

jest.mock("@/shared/config/businessAdmin", () => ({
  isBusinessAdminShellVisible: jest.fn(),
  isBusinessAdminBuildEnabled: jest.fn(() => false),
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
  it("always returns a route tree so deep links can mount guards", () => {
    isBusinessAdminShellVisible.mockReturnValue(false);
    const tree = runRoutes();
    expect(tree).not.toBeNull();
    expect(tree.props.path).toBe(BUSINESS_ADMIN_BASE_PATH);
  });

  it("includes configured placeholder modules such as accounting", () => {
    isBusinessAdminShellVisible.mockReturnValue(true);
    const tree = runRoutes();
    expect(tree).not.toBeNull();
    expect(getBusinessAdminNavItems().some((item) => item.id === "users")).toBe(true);
    expect(getBusinessAdminNavItems().some((item) => item.segment === "accounting")).toBe(true);
  });
});