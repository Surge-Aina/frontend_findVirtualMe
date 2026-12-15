import { isSharedAdminAccountingModuleEnabled } from "../sharedAdminAccounting";

describe("sharedAdminAccounting config", () => {
  it("is disabled by default", () => {
    expect(isSharedAdminAccountingModuleEnabled({})).toBe(false);
  });

  it("enables only when explicitly true", () => {
    expect(
      isSharedAdminAccountingModuleEnabled({ VITE_SHARED_ADMIN_ACCOUNTING_MODULE_ENABLED: "true" })
    ).toBe(true);
  });
});