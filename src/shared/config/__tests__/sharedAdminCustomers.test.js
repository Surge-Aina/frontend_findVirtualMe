import { isSharedAdminCustomersModuleEnabled } from "../sharedAdminCustomers";

describe("sharedAdminCustomers config", () => {
  it("is disabled by default", () => {
    expect(isSharedAdminCustomersModuleEnabled({})).toBe(false);
    expect(isSharedAdminCustomersModuleEnabled({ VITE_SHARED_ADMIN_CUSTOMERS_MODULE_ENABLED: "false" })).toBe(
      false
    );
  });

  it("enables only when explicitly true", () => {
    expect(isSharedAdminCustomersModuleEnabled({ VITE_SHARED_ADMIN_CUSTOMERS_MODULE_ENABLED: "true" })).toBe(
      true
    );
  });
});