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
    jest.useFakeTimers();
    jest.clearAllMocks();
    URL.createObjectURL = jest.fn(() => "blob:mock");
    URL.revokeObjectURL = jest.fn();
  });

  afterEach(() => {
    jest.useRealTimers();
    document.body.innerHTML = "";
  });

  it("parseContentDispositionFilename reads attachment names safely", () => {
    expect(
      parseContentDispositionFilename('attachment; filename="demo-site.zip"')
    ).toBe("demo-site.zip");
    expect(parseContentDispositionFilename("attachment; filename=../evil.zip")).toBe("evil.zip");
    expect(parseContentDispositionFilename(undefined)).toBeNull();
  });

  it("downloadSiteCodeExport attaches anchor, defers revokeObjectURL, and returns filename", async () => {
    let inBodyDuringClick = false;
    const anchor = document.createElement("a");
    anchor.click = jest.fn(() => {
      inBodyDuringClick = document.body.contains(anchor);
    });
    const createSpy = jest.spyOn(document, "createElement").mockReturnValue(anchor);

    mockAuthGet.mockResolvedValue({
      data: new Blob(["PK"], { type: "application/zip" }),
      headers: { "content-disposition": 'attachment; filename="acme-site.zip"' },
    });

    const resultPromise = downloadSiteCodeExport("507f1f77bcf86cd799439011", { source: "draft" });
    const result = await resultPromise;

    expect(mockAuthGet).toHaveBeenCalledWith("/api/portfolios/507f1f77bcf86cd799439011/export", {
      params: { source: "draft", format: "zip" },
      responseType: "blob",
    });
    expect(result.filename).toBe("acme-site.zip");
    expect(anchor.download).toBe("acme-site.zip");
    expect(anchor.style.display).toBe("none");
    expect(inBodyDuringClick).toBe(true);
    expect(document.body.contains(anchor)).toBe(false);
    expect(URL.revokeObjectURL).not.toHaveBeenCalled();

    jest.advanceTimersByTime(1000);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:mock");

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
    expect(URL.revokeObjectURL).not.toHaveBeenCalled();
  });
});