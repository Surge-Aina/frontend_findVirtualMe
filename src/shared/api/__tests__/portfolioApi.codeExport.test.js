const mockAuthGet = jest.fn();

jest.mock("../axiosAuth", () => ({
  __esModule: true,
  default: {
    get: (...args) => mockAuthGet(...args),
  },
}));

import {
  CODE_EXPORT_DISABLED_MESSAGE,
  downloadSiteCodeExport,
  isCodeExportDisabledError,
  parseContentDispositionFilename,
} from "../portfolioApi";

describe("portfolioApi code export", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    URL.createObjectURL = jest.fn(() => "blob:mock");
    URL.revokeObjectURL = jest.fn();
  });

  it("parseContentDispositionFilename reads attachment names safely", () => {
    expect(
      parseContentDispositionFilename('attachment; filename="demo-site.zip"')
    ).toBe("demo-site.zip");
    expect(parseContentDispositionFilename("attachment; filename=../evil.zip")).toBe("evil.zip");
    expect(parseContentDispositionFilename(undefined)).toBeNull();
  });

  it("downloadSiteCodeExport requests export with auth GET and blob response", async () => {
    const click = jest.fn();
    const anchor = { click, href: "", download: "", rel: "" };
    const createSpy = jest.spyOn(document, "createElement").mockReturnValue(anchor);

    mockAuthGet.mockResolvedValue({
      data: new Blob(["PK"], { type: "application/zip" }),
      headers: { "content-disposition": 'attachment; filename="acme-site.zip"' },
    });

    const result = await downloadSiteCodeExport("507f1f77bcf86cd799439011", { source: "draft" });

    expect(mockAuthGet).toHaveBeenCalledWith("/api/portfolios/507f1f77bcf86cd799439011/export", {
      params: { source: "draft", format: "zip" },
      responseType: "blob",
    });
    expect(result.filename).toBe("acme-site.zip");
    expect(anchor.download).toBe("acme-site.zip");
    expect(click).toHaveBeenCalled();

    createSpy.mockRestore();
  });

  it("maps FEATURE_CODE_EXPORT_DISABLED to a user-facing message", async () => {
    mockAuthGet.mockRejectedValue({
      response: {
        status: 404,
        data: { error: "FEATURE_CODE_EXPORT_DISABLED" },
      },
    });

    await expect(downloadSiteCodeExport("507f1f77bcf86cd799439011")).rejects.toMatchObject({
      message: CODE_EXPORT_DISABLED_MESSAGE,
      code: "FEATURE_CODE_EXPORT_DISABLED",
    });
    expect(isCodeExportDisabledError({ code: "FEATURE_CODE_EXPORT_DISABLED" })).toBe(true);
  });
});