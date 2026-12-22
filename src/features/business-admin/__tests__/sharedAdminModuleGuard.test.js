import { isSharedAdminModuleDisabledError } from "../sharedAdminModuleGuard";

describe("isSharedAdminModuleDisabledError", () => {
  it("detects 503 module_disabled", () => {
    expect(
      isSharedAdminModuleDisabledError({
        response: { status: 503, data: { code: "module_disabled" } },
      })
    ).toBe(true);
    expect(isSharedAdminModuleDisabledError({ response: { status: 503, data: {} } })).toBe(false);
    expect(isSharedAdminModuleDisabledError({ response: { status: 401 } })).toBe(false);
  });
});