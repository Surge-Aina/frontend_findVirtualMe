import axiosAuth from "../axiosAuth";
import { sharedAdminCustomersApi } from "../sharedAdminCustomersApi";

jest.mock("../axiosAuth", () => ({
  __esModule: true,
  default: {
    get: jest.fn(() => Promise.resolve({ data: {} })),
    post: jest.fn(() => Promise.resolve({ data: {} })),
    patch: jest.fn(() => Promise.resolve({ data: {} })),
    delete: jest.fn(() => Promise.resolve({ data: {} })),
  },
}));

describe("sharedAdminCustomersApi", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("sends Idempotency-Key on create", async () => {
    await sharedAdminCustomersApi.create("org1", { name: "A", email: "a@test.example" });
    expect(axiosAuth.post).toHaveBeenCalledWith(
      "/api/admin/orgs/org1/customers",
      { name: "A", email: "a@test.example" },
      expect.objectContaining({
        headers: expect.objectContaining({ "Idempotency-Key": expect.any(String) }),
      })
    );
  });

  it("sends If-Match on update when version provided", async () => {
    await sharedAdminCustomersApi.update(
      "org1",
      "cust1",
      { name: "B", email: "b@test.example" },
      { ifMatch: 3 }
    );
    expect(axiosAuth.patch).toHaveBeenCalledWith(
      "/api/admin/orgs/org1/customers/cust1",
      { name: "B", email: "b@test.example" },
      { headers: { "If-Match": "3" } }
    );
  });

  it("searches with q body", async () => {
    await sharedAdminCustomersApi.search("org1", { q: "jane" });
    expect(axiosAuth.post).toHaveBeenCalledWith(
      "/api/admin/orgs/org1/customers/search",
      { q: "jane" },
      { params: undefined }
    );
  });
});