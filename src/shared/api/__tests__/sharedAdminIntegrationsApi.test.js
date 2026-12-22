import { sharedAdminIntegrationsApi } from "../sharedAdminIntegrationsApi";

const mockPost = jest.fn();
const mockGet = jest.fn();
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

describe("sharedAdminIntegrationsApi", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("sends Idempotency-Key on connect", async () => {
    await sharedAdminIntegrationsApi.createIntegration(
      "org1",
      { provider: "acme", apiKey: "k" },
      { idempotencyKey: "idem-1" }
    );
    expect(mockPost).toHaveBeenCalledWith("/api/admin/orgs/org1/integrations", expect.any(Object), {
      headers: { "Idempotency-Key": "idem-1" },
    });
  });

  it("calls webhook test and rotate-secret routes", async () => {
    await sharedAdminIntegrationsApi.testWebhookEndpoint("org1", "ep1");
    expect(mockPost).toHaveBeenCalledWith("/api/admin/orgs/org1/webhook-endpoints/ep1/test");

    await sharedAdminIntegrationsApi.rotateWebhookSecret("org1", "ep1", { gracePeriodSeconds: 0 });
    expect(mockPost).toHaveBeenCalledWith(
      "/api/admin/orgs/org1/webhook-endpoints/ep1/rotate-secret",
      { gracePeriodSeconds: 0 }
    );
  });
});