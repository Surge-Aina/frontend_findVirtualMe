import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import BusinessAdminUsersRolesShared from "../pages/BusinessAdminUsersRolesShared";
import { sharedAdminUsersRolesApi } from "@/shared/api/sharedAdminUsersRolesApi";
import { AccountContext } from "@/shared/context/AccountContext";

jest.mock("@/shared/config/accountTeams", () => ({
  isAccountTeamsEnabled: () => true,
}));

jest.mock("@/shared/api/sharedAdminUsersRolesApi", () => ({
  sharedAdminUsersRolesApi: {
    getMyPermissions: jest.fn(),
    listMembers: jest.fn(),
    listInvites: jest.fn(),
    listMemberAudit: jest.fn(),
    createInvite: jest.fn(),
    updateMember: jest.fn(),
    removeMember: jest.fn(),
    updateInvite: jest.fn(),
    regenerateInvite: jest.fn(),
    revokeInvite: jest.fn(),
  },
}));

const accountValue = {
  activeAccountId: "acc1",
  activeAccount: { id: "acc1", name: "Workspace", role: "account_admin" },
};

describe("BusinessAdminUsersRolesShared", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    sharedAdminUsersRolesApi.getMyPermissions.mockResolvedValue({
      data: {
        permissions: [
          "members:read",
          "members:update_role",
          "members:remove",
          "members:invite",
          "invites:read",
          "invites:revoke",
          "members:audit",
        ],
      },
    });
    sharedAdminUsersRolesApi.listMembers.mockResolvedValue({
      data: {
        items: [
          {
            id: "m1",
            name: "Ada Admin",
            role: "account_admin",
            status: "active",
            isOwner: true,
          },
        ],
      },
    });
    sharedAdminUsersRolesApi.listInvites.mockResolvedValue({ data: { items: [] } });
    sharedAdminUsersRolesApi.listMemberAudit.mockResolvedValue({ data: { items: [] } });
  });

  it("lists active members and hides invite form for viewers", async () => {
    sharedAdminUsersRolesApi.getMyPermissions.mockResolvedValueOnce({
      data: { permissions: ["members:read"] },
    });
    render(
      <AccountContext.Provider value={accountValue}>
        <MemoryRouter>
          <BusinessAdminUsersRolesShared />
        </MemoryRouter>
      </AccountContext.Provider>
    );
    expect(await screen.findByText("Ada Admin")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /create invite/i })).not.toBeInTheDocument();
    expect(screen.queryByRole("tab", { name: /history/i })).not.toBeInTheDocument();
  });

  it("shows instant invite link after creating an invite", async () => {
    const user = userEvent.setup();
    sharedAdminUsersRolesApi.createInvite.mockResolvedValueOnce({
      data: {
        id: "inv1",
        acceptUrl: "https://app.example.test/invite/accept?token=abc",
        role: "viewer",
        channel: "email",
        status: "pending",
        delivery: "link",
      },
    });
    render(
      <AccountContext.Provider value={accountValue}>
        <MemoryRouter>
          <BusinessAdminUsersRolesShared />
        </MemoryRouter>
      </AccountContext.Provider>
    );
    await user.click(await screen.findByRole("button", { name: /invites/i }));
    await user.type(screen.getByPlaceholderText("teammate@example.test"), "guest@example.test");
    await user.click(screen.getByRole("button", { name: /create invite/i }));
    await waitFor(() => {
      expect(sharedAdminUsersRolesApi.createInvite).toHaveBeenCalled();
    });
    expect(
      await screen.findByDisplayValue("https://app.example.test/invite/accept?token=abc")
    ).toBeInTheDocument();
  });

  it("loads more members when nextCursor is present", async () => {
    const user = userEvent.setup();
    sharedAdminUsersRolesApi.listMembers
      .mockResolvedValueOnce({
        data: {
          items: [{ id: "m1", name: "Page One", role: "viewer", status: "active" }],
          nextCursor: "cursor-2",
        },
      })
      .mockResolvedValueOnce({
        data: {
          items: [{ id: "m2", name: "Page Two", role: "editor", status: "active" }],
          nextCursor: null,
        },
      });
    render(
      <AccountContext.Provider value={accountValue}>
        <MemoryRouter>
          <BusinessAdminUsersRolesShared />
        </MemoryRouter>
      </AccountContext.Provider>
    );
    expect(await screen.findByText("Page One")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /load more/i }));
    expect(await screen.findByText("Page Two")).toBeInTheDocument();
    expect(sharedAdminUsersRolesApi.listMembers).toHaveBeenLastCalledWith("acc1", {
      limit: 25,
      cursor: "cursor-2",
    });
  });
});