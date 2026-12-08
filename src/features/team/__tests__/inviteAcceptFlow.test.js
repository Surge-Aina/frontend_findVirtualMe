import { resolveJoinedWorkspaceLabel } from "../inviteAcceptFlow";
import { accountsApi } from "@/shared/api/accountsApi";

jest.mock("@/shared/api/accountsApi", () => ({
  accountsApi: {
    listMine: jest.fn(),
  },
}));

describe("resolveJoinedWorkspaceLabel", () => {
  it("uses resolveWorkspaceDisplayName instead of generic Workspace", async () => {
    accountsApi.listMine.mockResolvedValue({
      data: {
        accounts: [{ id: "acc-9", name: "Workspace", role: "account_admin" }],
      },
    });
    await expect(
      resolveJoinedWorkspaceLabel("acc-9", { businessName: "North Crumb Bakery" })
    ).resolves.toBe("North Crumb Bakery");
  });
});