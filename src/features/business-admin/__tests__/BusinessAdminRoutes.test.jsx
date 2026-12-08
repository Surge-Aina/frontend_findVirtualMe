import { BusinessAdminAppRoutes } from "../BusinessAdminRoutes";
import { getBusinessAdminNavItems } from "../registry";

jest.mock("@/shared/config/businessAdmin", () => ({
  isBusinessAdminEnabled: jest.fn(),
}));

const { isBusinessAdminEnabled } = require("@/shared/config/businessAdmin");

describe("BusinessAdminAppRoutes", () => {
  it("returns null when the flag is off", () => {
    isBusinessAdminEnabled.mockReturnValue(false);
    expect(BusinessAdminAppRoutes()).toBeNull();
  });

  it("returns a route tree when the flag is on", () => {
    isBusinessAdminEnabled.mockReturnValue(true);
    const tree = BusinessAdminAppRoutes();
    expect(tree).not.toBeNull();
    expect(tree.props.path).toBe("/admin/business");
    expect(getBusinessAdminNavItems().some((item) => item.id === "users")).toBe(true);
  });
});