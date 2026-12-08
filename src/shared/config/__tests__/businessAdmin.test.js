import {
  isBusinessAdminBuildEnabled,
  isBusinessAdminEnabled,
  isBusinessAdminShellVisible,
} from "../businessAdmin";

describe("businessAdmin config", () => {
  const envOff = { VITE_BUSINESS_ADMIN_ENABLED: undefined };
  const envOn = { VITE_BUSINESS_ADMIN_ENABLED: "true" };

  test("build flag defaults off", () => {
    expect(isBusinessAdminEnabled(envOff)).toBe(false);
    expect(isBusinessAdminBuildEnabled({ VITE_BUSINESS_ADMIN_ENABLED: "false" })).toBe(false);
  });

  test("build flag on when env is true", () => {
    expect(isBusinessAdminBuildEnabled(envOn)).toBe(true);
  });

  test("shell visible for build flag, super admin, or account feature", () => {
    expect(isBusinessAdminShellVisible({ env: envOff, user: { role: "customer" } })).toBe(false);
    expect(isBusinessAdminShellVisible({ env: envOn, user: { role: "customer" } })).toBe(true);
    expect(
      isBusinessAdminShellVisible({
        env: envOff,
        user: { role: "super_admin" },
        activeAccount: { features: { adminShell: false } },
      })
    ).toBe(false);
    expect(
      isBusinessAdminShellVisible({
        env: envOff,
        user: { role: "customer" },
        activeAccount: { id: "acc1", features: { adminShell: true } },
      })
    ).toBe(true);
    expect(
      isBusinessAdminShellVisible({
        env: envOff,
        user: { role: "customer" },
        activeAccount: { id: "acc1", features: { adminShell: false } },
      })
    ).toBe(false);
  });
});