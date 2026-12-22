import { isCodeExportEnabled } from "../codeExportFlag";

describe("codeExportFlag", () => {
  it("is off unless env is exactly true", () => {
    expect(isCodeExportEnabled({ VITE_CODE_EXPORT_ENABLED: "" })).toBe(false);
    expect(isCodeExportEnabled({})).toBe(false);
    expect(isCodeExportEnabled({ VITE_CODE_EXPORT_ENABLED: "TRUE" })).toBe(false);
    expect(isCodeExportEnabled({ VITE_CODE_EXPORT_ENABLED: "1" })).toBe(false);
    expect(isCodeExportEnabled({ VITE_CODE_EXPORT_ENABLED: "true" })).toBe(true);
  });
});