import axiosAuth from "../axiosAuth";
import { sharedAdminOrdersApi } from "../sharedAdminOrdersApi";

jest.mock("../axiosAuth", () => ({
  get: jest.fn(() => Promise.resolve({ data: {} })),
  post: jest.fn(() => Promise.resolve({ data: {} })),
  patch: jest.fn(() => Promise.resolve({ data: {} })),
}));

describe("sharedAdminOrdersApi", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("creates an order with Idempotency-Key", async () => {
    await sharedAdminOrdersApi.create(
      "org1",
      { status: "draft", currency: "USD", items: [] },
      { idempotencyKey: "idem-uuid" }
    );
    expect(axiosAuth.post).toHaveBeenCalledWith(
      "/api/admin/orgs/org1/orders",
      { status: "draft", currency: "USD", items: [] },
      { headers: { "Idempotency-Key": "idem-uuid" } }
    );
  });

  it("posts cancel and notes endpoints", async () => {
    await sharedAdminOrdersApi.cancel("org1", "o1", {}, { idempotencyKey: "c1" });
    await sharedAdminOrdersApi.listNotes("org1", "o1", { limit: 10 });
    await sharedAdminOrdersApi.createNote("org1", "o1", { body: "hi" });
    expect(axiosAuth.post).toHaveBeenCalledWith(
      "/api/admin/orgs/org1/orders/o1/cancel",
      {},
      { headers: { "Idempotency-Key": "c1" } }
    );
    expect(axiosAuth.get).toHaveBeenCalledWith("/api/admin/orgs/org1/orders/o1/notes", {
      params: { limit: 10 },
    });
    expect(axiosAuth.post).toHaveBeenCalledWith("/api/admin/orgs/org1/orders/o1/notes", {
      body: "hi",
    });
  });
});