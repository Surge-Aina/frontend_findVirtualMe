import { isVersionDiffEnabled } from "../versionDiffFlag";

describe("isVersionDiffEnabled", () => {
  it("is false by default", () => {
    expect(isVersionDiffEnabled({ VITE_VERSION_DIFF_ENABLED: "" })).toBe(false);
    expect(isVersionDiffEnabled({})).toBe(false);
  });

  it("is true only when env is exactly true (case insensitive)", () => {
    expect(isVersionDiffEnabled({ VITE_VERSION_DIFF_ENABLED: "true" })).toBe(true);
    expect(isVersionDiffEnabled({ VITE_VERSION_DIFF_ENABLED: "TRUE" })).toBe(true);
    expect(isVersionDiffEnabled({ VITE_VERSION_DIFF_ENABLED: "1" })).toBe(false);
  });
});