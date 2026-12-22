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

  it("shows only live nav entries for normal users when flags are off", () => {
    const envOff = {};
    const items = getVisibleBusinessAdminNavItems(envOff, { user: { role: "account_admin" } });
    const ids = items.map((item) => item.id);
    expect(ids).toEqual(["overview", "users"]);
    expect(ids).not.toContain("connected-apps");
    expect(ids).not.toContain("accounting");
    expect(ids).not.toContain("customers");
    expect(ids).not.toContain("orders");
  });

  it("shows placeholder modules labeled off for super_admin", () => {
    const envOff = {};
    const items = getVisibleBusinessAdminNavItems(envOff, {
      user: { role: "super_admin" },
    });
    const connected = items.find((item) => item.id === "connected-apps");
    const accounting = items.find((item) => item.id === "accounting");
    expect(connected?.label).toBe("Connected apps (off)");
    expect(connected?.navDisabled).toBe(true);
    expect(accounting?.label).toBe("Accounting (off)");
    expect(accounting?.navDisabled).toBe(true);
  });

  it("shows connected apps nav when integrations flags are on", () => {
    const envOn = {
      VITE_BUSINESS_ADMIN_ENABLED: "true",
      VITE_SHARED_ADMIN_INTEGRATIONS_MODULE_ENABLED: "true",
    };
    expect(getVisibleBusinessAdminNavItems(envOn).some((item) => item.id === "connected-apps")).toBe(
      true
    );
    const connected = getBusinessAdminNavItems(envOn).find((item) => item.id === "connected-apps");
    expect(connected?.placeholder).toBeFalsy();
    expect(connected?.module).toBe("integrations");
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