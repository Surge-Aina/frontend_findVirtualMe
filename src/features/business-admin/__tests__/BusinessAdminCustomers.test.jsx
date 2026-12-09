import React from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import BusinessAdminCustomers from "../pages/BusinessAdminCustomers";
import { AccountContext } from "@/shared/context/AccountContext";

jest.mock("@/shared/config/sharedAdminCustomers", () => ({
  isSharedAdminCustomersModuleEnabled: jest.fn(),
}));

jest.mock("@/shared/config/accountTeams", () => ({
  isAccountTeamsEnabled: jest.fn(() => true),
}));

jest.mock("@/shared/api/sharedAdminCustomersApi", () => ({
  sharedAdminCustomersApi: {
    list: jest.fn(() => Promise.resolve({ data: { items: [] } })),
  },
}));

const { isSharedAdminCustomersModuleEnabled } = require("@/shared/config/sharedAdminCustomers");

const accountValue = {
  activeAccountId: "acc1",
  activeAccount: { id: "acc1" },
};

describe("BusinessAdminCustomers", () => {
  beforeEach(() => {
    isSharedAdminCustomersModuleEnabled.mockReset();
  });

  it("renders nothing when module flag is off", () => {
    isSharedAdminCustomersModuleEnabled.mockReturnValue(false);
    const { container } = render(
      <AccountContext.Provider value={accountValue}>
        <MemoryRouter>
          <BusinessAdminCustomers />
        </MemoryRouter>
      </AccountContext.Provider>
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("shows list shell when module flag is on", () => {
    isSharedAdminCustomersModuleEnabled.mockReturnValue(true);
    render(
      <AccountContext.Provider value={accountValue}>
        <MemoryRouter>
          <BusinessAdminCustomers />
        </MemoryRouter>
      </AccountContext.Provider>
    );
    expect(screen.getByRole("heading", { name: /customers/i })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /new customer/i })).toBeInTheDocument();
  });
});