import { isSharedAdminIntegrationsModuleEnabled } from "../sharedAdminIntegrations";

describe("sharedAdminIntegrations config", () => {
  it("is off unless business admin and integrations flags are true", () => {
    expect(isSharedAdminIntegrationsModuleEnabled({})).toBe(false);
    expect(
      isSharedAdminIntegrationsModuleEnabled({
        VITE_SHARED_ADMIN_INTEGRATIONS_MODULE_ENABLED: "true",
      })
    ).toBe(false);
    expect(
      isSharedAdminIntegrationsModuleEnabled({
        VITE_BUSINESS_ADMIN_ENABLED: "true",
        VITE_SHARED_ADMIN_INTEGRATIONS_MODULE_ENABLED: "false",
      })
    ).toBe(false);
    expect(
      isSharedAdminIntegrationsModuleEnabled({
        VITE_BUSINESS_ADMIN_ENABLED: "true",
        VITE_SHARED_ADMIN_INTEGRATIONS_MODULE_ENABLED: "true",
      })
    ).toBe(true);
  });
});