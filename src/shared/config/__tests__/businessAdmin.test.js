import { isBusinessAdminEnabled } from "../businessAdmin";

describe("businessAdmin config", () => {
  test("defaults off", () => {
    expect(isBusinessAdminEnabled({ VITE_BUSINESS_ADMIN_ENABLED: undefined })).toBe(false);
    expect(isBusinessAdminEnabled({ VITE_BUSINESS_ADMIN_ENABLED: "false" })).toBe(false);
  });

  test("enabled when env is true", () => {
    expect(isBusinessAdminEnabled({ VITE_BUSINESS_ADMIN_ENABLED: "true" })).toBe(true);
  });
});