import {
  businessAdminTableHeaderProps,
  isBusinessAdminA11yEnabled,
} from "@/shared/config/businessAdminA11y";

describe("businessAdminA11y flag", () => {
  it("is false unless VITE_BUSINESS_ADMIN_A11Y_ENABLED is exactly true", () => {
    expect(isBusinessAdminA11yEnabled({})).toBe(false);
    expect(isBusinessAdminA11yEnabled({ VITE_BUSINESS_ADMIN_A11Y_ENABLED: "" })).toBe(false);
    expect(isBusinessAdminA11yEnabled({ VITE_BUSINESS_ADMIN_A11Y_ENABLED: "false" })).toBe(false);
    expect(isBusinessAdminA11yEnabled({ VITE_BUSINESS_ADMIN_A11Y_ENABLED: "1" })).toBe(false);
    expect(isBusinessAdminA11yEnabled({ VITE_BUSINESS_ADMIN_A11Y_ENABLED: "TRUE" })).toBe(false);
    expect(isBusinessAdminA11yEnabled({ VITE_BUSINESS_ADMIN_A11Y_ENABLED: "true" })).toBe(true);
  });

  it("adds scope=col table header props only when enabled", () => {
    expect(businessAdminTableHeaderProps({})).toEqual({});
    expect(businessAdminTableHeaderProps({ VITE_BUSINESS_ADMIN_A11Y_ENABLED: "true" })).toEqual({
      scope: "col",
    });
  });
});