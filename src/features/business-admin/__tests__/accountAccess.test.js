import { canManageAccountMembers } from "../accountAccess";

describe("canManageAccountMembers", () => {
  it("allows account_admin", () => {
    expect(canManageAccountMembers({ role: "account_admin" }, { role: "customer" })).toBe(true);
  });

  it("denies editor and viewer", () => {
    expect(canManageAccountMembers({ role: "editor" }, { role: "customer" })).toBe(false);
    expect(canManageAccountMembers({ role: "viewer" }, { role: "customer" })).toBe(false);
  });

  it("allows super_admin regardless of account role", () => {
    expect(canManageAccountMembers({ role: "viewer" }, { role: "super_admin" })).toBe(true);
  });
});