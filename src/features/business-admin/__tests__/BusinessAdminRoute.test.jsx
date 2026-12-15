import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import BusinessAdminRoute from "../BusinessAdminRoute";
import { AuthContext } from "@/shared/context/AuthContext";
import { AccountContext } from "@/shared/context/AccountContext";

jest.mock("@/shared/config/businessAdmin", () => ({
  isBusinessAdminShellVisible: jest.fn(),
  isBusinessAdminBuildEnabled: jest.fn(),
}));

const { isBusinessAdminShellVisible, isBusinessAdminBuildEnabled } = require("@/shared/config/businessAdmin");

const accountValue = {
  accounts: [],
  activeAccountId: "acc1",
  activeAccount: { id: "acc1", features: { adminShell: true } },
  setActiveAccountId: jest.fn(),
  refreshAccounts: jest.fn(),
  loading: false,
};

function renderRoute(user) {
  return render(
    <AuthContext.Provider
      value={{
        user,
        token: "tok",
        loading: false,
        login: jest.fn(),
        logout: jest.fn(),
        refreshUser: jest.fn(),
      }}
    >
      <AccountContext.Provider value={accountValue}>
        <MemoryRouter initialEntries={["/admin/business"]}>
          <Routes>
            <Route
              path="/admin/business"
              element={
                <BusinessAdminRoute>
                  <div>Business shell</div>
                </BusinessAdminRoute>
              }
            />
            <Route path="/admin-choice" element={<div>Admin choice</div>} />
            <Route path="/dashboard" element={<div>Dashboard</div>} />
          </Routes>
        </MemoryRouter>
      </AccountContext.Provider>
    </AuthContext.Provider>
  );
}

describe("BusinessAdminRoute", () => {
  beforeEach(() => {
    isBusinessAdminShellVisible.mockReturnValue(true);
    isBusinessAdminBuildEnabled.mockReturnValue(false);
  });

  it("redirects super_admin to admin-choice when business admin build flag is off", () => {
    renderRoute({ _id: "sa1", role: "super_admin" });
    expect(screen.getByText("Admin choice")).toBeInTheDocument();
    expect(screen.queryByText("Business shell")).not.toBeInTheDocument();
  });

  it("allows super_admin into the shell when business admin build flag is on", () => {
    isBusinessAdminBuildEnabled.mockReturnValue(true);
    renderRoute({ _id: "sa1", role: "super_admin" });
    expect(screen.getByText("Business shell")).toBeInTheDocument();
  });

  it("renders children for a customer when the shell is visible", () => {
    renderRoute({ _id: "u1", role: "customer" });
    expect(screen.getByText("Business shell")).toBeInTheDocument();
  });

  it("shows unavailable message instead of a blank page when shell is hidden", () => {
    isBusinessAdminShellVisible.mockReturnValue(false);
    renderRoute({ _id: "u1", role: "customer" });
    expect(screen.getByText(/isn.t available for this workspace/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /back to dashboard/i })).toHaveAttribute("href", "/dashboard");
  });
});