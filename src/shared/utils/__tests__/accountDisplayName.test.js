import { resolveWorkspaceDisplayName } from "../accountDisplayName";

describe("resolveWorkspaceDisplayName", () => {
  it("uses owner business name when account label is generic Workspace", () => {
    expect(
      resolveWorkspaceDisplayName(
        { name: "Workspace", role: "account_admin" },
        { businessName: "Demo Crumb Bakery" }
      )
    ).toBe("Demo Crumb Bakery");
  });

  it("does not use invitee business name for a shared workspace", () => {
    expect(
      resolveWorkspaceDisplayName(
        { name: "Workspace", role: "editor" },
        { businessName: "My Personal Biz" }
      )
    ).toBe("Workspace");
  });

  it("keeps a custom account name", () => {
    expect(resolveWorkspaceDisplayName({ name: "North Ops" }, {})).toBe("North Ops");
  });

  it("falls back to possessive workspace label from the user's name", () => {
    expect(
      resolveWorkspaceDisplayName(
        { name: "Workspace", role: "account_admin" },
        { firstName: "Alex", lastName: "Owner" }
      )
    ).toBe("Alex Owner's workspace");
  });
});