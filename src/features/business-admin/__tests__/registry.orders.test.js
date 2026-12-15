import {
  getBusinessAdminModuleTiles,
  getBusinessAdminNavItems,
  getVisibleBusinessAdminNavItems,
} from "../registry";

describe("business admin registry orders", () => {
  it("hides orders when module flag is off", () => {
    expect(getVisibleBusinessAdminNavItems({}).some((item) => item.id === "orders")).toBe(false);
  });

  it("shows orders when module flag is on", () => {
    expect(
      getVisibleBusinessAdminNavItems({ VITE_SHARED_ADMIN_ORDERS_MODULE_ENABLED: "true" }).some(
        (item) => item.id === "orders"
      )
    ).toBe(true);
    expect(getBusinessAdminNavItems().find((item) => item.id === "orders")?.placeholder).toBeFalsy();
  });

  it("excludes module overview tiles when flags are off for normal users", () => {
    expect(getBusinessAdminModuleTiles({})).toEqual([]);
  });

  it("shows disabled module tiles labeled off for super_admin", () => {
    const tiles = getBusinessAdminModuleTiles(
      {},
      { user: { role: "super_admin" } }
    );
    expect(tiles.map((t) => t.label)).toEqual(expect.arrayContaining(["Customers (off)", "Orders (off)"]));
  });
});