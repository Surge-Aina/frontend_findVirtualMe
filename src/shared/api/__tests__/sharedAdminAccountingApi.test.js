import axiosAuth from "../axiosAuth";
import { sharedAdminAccountingApi } from "../sharedAdminAccountingApi";

jest.mock("../axiosAuth", () => ({
  get: jest.fn(() => Promise.resolve({ data: {} })),
  put: jest.fn(() => Promise.resolve({ data: {} })),
  post: jest.fn(() => Promise.resolve({ data: {} })),
}));

describe("sharedAdminAccountingApi v2", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("getPeriodSummary sends only allowed query params", async () => {
    await sharedAdminAccountingApi.getPeriodSummary("org1", {
      from: "2026-01-01",
      to: "2026-01-07",
      compare: "previous_period",
      currency: "USD",
      email: "ignored@example.com",
    });
    expect(axiosAuth.get).toHaveBeenCalledWith(
      "/api/admin/orgs/org1/accounting/period-summary",
      {
        params: {
          from: "2026-01-01",
          to: "2026-01-07",
          compare: "previous_period",
          currency: "USD",
        },
      }
    );
  });

  it("exportAccountingCsvV2 returns blob, truncated flag, and filename", async () => {
    const blob = new Blob(["a,b"]);
    axiosAuth.get.mockResolvedValueOnce({
      data: blob,
      headers: {
        "x-export-truncated": "true",
        "content-disposition": 'attachment; filename="ledger-2026-12-23.csv"',
      },
    });
    const result = await sharedAdminAccountingApi.exportAccountingCsvV2("org1", {
      from: "2026-12-01",
      to: "2026-12-07",
      currency: "INR",
    });
    expect(axiosAuth.get).toHaveBeenCalledWith("/api/admin/orgs/org1/accounting/export.csv", {
      params: { from: "2026-12-01", to: "2026-12-07", currency: "INR" },
      responseType: "blob",
    });
    expect(result.blob).toBe(blob);
    expect(result.truncated).toBe(true);
    expect(result.filename).toBe("ledger-2026-12-23.csv");
  });

  it("exportAccountingCsvV2 treats missing truncation header as false", async () => {
    axiosAuth.get.mockResolvedValueOnce({
      data: new Blob([]),
      headers: {},
    });
    const result = await sharedAdminAccountingApi.exportAccountingCsvV2("org1", {
      from: "2026-12-01",
      to: "2026-12-07",
    });
    expect(result.truncated).toBe(false);
    expect(result.filename).toBe("ledger-export.csv");
  });
});