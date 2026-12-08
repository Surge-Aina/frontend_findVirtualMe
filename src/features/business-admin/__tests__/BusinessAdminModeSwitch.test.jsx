import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import BusinessAdminModeSwitch from "../BusinessAdminModeSwitch";
import { AuthContext } from "@/shared/context/AuthContext";

jest.mock("@/shared/config/businessAdmin", () => ({
  isBusinessAdminEnabled: jest.fn(),
}));

const { isBusinessAdminEnabled } = require("@/shared/config/businessAdmin");

const authValue = {
  user: { _id: "u1", role: "customer", email: "cust@example.test" },
  token: "tok",
  loading: false,
  login: jest.fn(),
  logout: jest.fn(),
  refreshUser: jest.fn(),
};

describe("BusinessAdminModeSwitch", () => {
  beforeEach(() => {
    isBusinessAdminEnabled.mockReset();
  });

  it("renders nothing when the flag is off", () => {
    isBusinessAdminEnabled.mockReturnValue(false);
    const { container } = render(
      <AuthContext.Provider value={authValue}>
        <MemoryRouter>
          <BusinessAdminModeSwitch />
        </MemoryRouter>
      </AuthContext.Provider>
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("shows Website and Business admin tabs when the flag is on", () => {
    isBusinessAdminEnabled.mockReturnValue(true);
    render(
      <AuthContext.Provider value={authValue}>
        <MemoryRouter initialEntries={["/dashboard"]}>
          <BusinessAdminModeSwitch />
        </MemoryRouter>
      </AuthContext.Provider>
    );
    expect(screen.getByRole("tab", { name: /website/i })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: /business admin/i })).toBeInTheDocument();
  });
});