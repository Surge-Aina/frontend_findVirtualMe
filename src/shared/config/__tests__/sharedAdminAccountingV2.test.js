import { isSharedAdminAccountingV2Enabled } from "../sharedAdminAccountingV2";

describe("sharedAdminAccountingV2 config", () => {
  it("is disabled by default", () => {
    expect(isSharedAdminAccountingV2Enabled({})).toBe(false);
  });

  it("requires module flag enabled with strict v2 true", () => {
    expect(
      isSharedAdminAccountingV2Enabled({
        VITE_SHARED_ADMIN_ACCOUNTING_V2_ENABLED: "true",
      })
    ).toBe(false);
    expect(
      isSharedAdminAccountingV2Enabled({
        VITE_SHARED_ADMIN_ACCOUNTING_MODULE_ENABLED: "true",
        VITE_SHARED_ADMIN_ACCOUNTING_V2_ENABLED: "TRUE",
      })
    ).toBe(false);
    expect(
      isSharedAdminAccountingV2Enabled({
        VITE_SHARED_ADMIN_ACCOUNTING_MODULE_ENABLED: "true",
        VITE_SHARED_ADMIN_ACCOUNTING_V2_ENABLED: "true",
      })
    ).toBe(true);
  });
});