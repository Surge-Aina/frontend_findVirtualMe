import { getBusinessAdminNavItems, getVisibleBusinessAdminNavItems } from "../registry";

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
});