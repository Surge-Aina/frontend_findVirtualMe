import {
  getBusinessAdminNavItems,
  getVisibleBusinessAdminNavItems,
} from "../registry";

describe("business admin registry", () => {
  it("hides customers nav when module flag is off", () => {
    const envOff = {};
    const visibleOff = getVisibleBusinessAdminNavItems(envOff);
    expect(visibleOff.some((item) => item.id === "customers")).toBe(false);
    expect(getBusinessAdminNavItems().some((item) => item.id === "customers")).toBe(true);
  });

  it("shows customers nav when module flag is on", () => {
    const envOn = { VITE_SHARED_ADMIN_CUSTOMERS_MODULE_ENABLED: "true" };
    expect(getVisibleBusinessAdminNavItems(envOn).some((item) => item.id === "customers")).toBe(
      true
    );
  });

  it("shows customers nav labeled off for super_admin when module flag is off", () => {
    const envOff = {};
    const items = getVisibleBusinessAdminNavItems(envOff, {
      user: { role: "super_admin" },
    });
    const customers = items.find((item) => item.id === "customers");
    expect(customers?.label).toBe("Customers (off)");
    expect(customers?.navDisabled).toBe(true);
  });
});