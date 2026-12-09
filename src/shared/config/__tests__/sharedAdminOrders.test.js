import { isSharedAdminOrdersModuleEnabled } from "../sharedAdminOrders";

describe("sharedAdminOrders config", () => {
  it("is disabled by default", () => {
    expect(isSharedAdminOrdersModuleEnabled({})).toBe(false);
  });

  it("enables only when explicitly true", () => {
    expect(isSharedAdminOrdersModuleEnabled({ VITE_SHARED_ADMIN_ORDERS_MODULE_ENABLED: "true" })).toBe(
      true
    );
  });
});