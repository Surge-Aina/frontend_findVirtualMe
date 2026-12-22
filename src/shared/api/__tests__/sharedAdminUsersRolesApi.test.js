import { sharedAdminUsersRolesApi } from "../sharedAdminUsersRolesApi";

const mockGet = jest.fn();
const mockPost = jest.fn();
const mockPatch = jest.fn();
const mockDelete = jest.fn();

jest.mock("../axiosAuth", () => ({
  __esModule: true,
  default: {
    get: (...args) => mockGet(...args),
    post: (...args) => mockPost(...args),
    patch: (...args) => mockPatch(...args),
    delete: (...args) => mockDelete(...args),
  },
}));

describe("sharedAdminUsersRolesApi", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("lists members with org path", async () => {
    await sharedAdminUsersRolesApi.listMembers("org1", { limit: 10 });
    expect(mockGet).toHaveBeenCalledWith("/api/admin/orgs/org1/members", { params: { limit: 10 } });
  });

  it("creates invite with idempotency header", async () => {
    await sharedAdminUsersRolesApi.createInvite(
      "org1",
      { email: "a@example.test", role: "viewer" },
      { idempotencyKey: "key-1" }
    );
    expect(mockPost).toHaveBeenCalledWith(
      "/api/admin/orgs/org1/invites",
      { email: "a@example.test", role: "viewer" },
      { headers: { "Idempotency-Key": "key-1" } }
    );
  });

  it("loads caller permissions", async () => {
    await sharedAdminUsersRolesApi.getMyPermissions("org1");
    expect(mockGet).toHaveBeenCalledWith("/api/admin/orgs/org1/me/permissions");
  });
});