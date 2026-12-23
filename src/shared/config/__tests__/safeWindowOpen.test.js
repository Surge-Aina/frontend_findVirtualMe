import { isSafeWindowOpenEnabled } from "../safeWindowOpen";

describe("safeWindowOpen flag", () => {
  it("is false unless VITE_SAFE_WINDOW_OPEN_ENABLED is exactly true", () => {
    expect(isSafeWindowOpenEnabled({})).toBe(false);
    expect(isSafeWindowOpenEnabled({ VITE_SAFE_WINDOW_OPEN_ENABLED: "" })).toBe(false);
    expect(isSafeWindowOpenEnabled({ VITE_SAFE_WINDOW_OPEN_ENABLED: "false" })).toBe(false);
    expect(isSafeWindowOpenEnabled({ VITE_SAFE_WINDOW_OPEN_ENABLED: "1" })).toBe(false);
    expect(isSafeWindowOpenEnabled({ VITE_SAFE_WINDOW_OPEN_ENABLED: "TRUE" })).toBe(false);
    expect(isSafeWindowOpenEnabled({ VITE_SAFE_WINDOW_OPEN_ENABLED: "true" })).toBe(true);
  });
});