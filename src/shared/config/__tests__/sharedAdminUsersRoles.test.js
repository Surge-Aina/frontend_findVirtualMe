import { isSharedAdminUsersRolesModuleEnabled } from "../sharedAdminUsersRoles";

describe("sharedAdminUsersRoles config", () => {
  it("is off by default", () => {
    expect(isSharedAdminUsersRolesModuleEnabled({})).toBe(false);
  });

  it("requires business admin build flag and module flag", () => {
    expect(
      isSharedAdminUsersRolesModuleEnabled({
        VITE_SHARED_ADMIN_USERS_ROLES_MODULE_ENABLED: "true",
      })
    ).toBe(false);
    expect(
      isSharedAdminUsersRolesModuleEnabled({
        VITE_BUSINESS_ADMIN_ENABLED: "true",
        VITE_SHARED_ADMIN_USERS_ROLES_MODULE_ENABLED: "true",
      })
    ).toBe(true);
  });
});