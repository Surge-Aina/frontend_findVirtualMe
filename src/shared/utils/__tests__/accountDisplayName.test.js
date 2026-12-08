import { resolveWorkspaceDisplayName } from "../accountDisplayName";

describe("resolveWorkspaceDisplayName", () => {
  it("uses business name when account label is generic Workspace", () => {
    expect(
      resolveWorkspaceDisplayName({ name: "Workspace" }, { businessName: "Demo Crumb Bakery" })
    ).toBe("Demo Crumb Bakery");
  });

  it("keeps a custom account name", () => {
    expect(resolveWorkspaceDisplayName({ name: "North Ops" }, {})).toBe("North Ops");
  });
});