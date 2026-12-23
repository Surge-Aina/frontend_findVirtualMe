import {
  BLANK_TARGET_FEATURES,
  openQrLink,
  openResumeLink,
  openSanitizedInNewTab,
} from "../safeWindowOpen";

jest.mock("@/shared/config/safeWindowOpen", () => ({
  isSafeWindowOpenEnabled: jest.fn(),
}));

const { isSafeWindowOpenEnabled } = require("@/shared/config/safeWindowOpen");

const snapshot = process.env.VITE_SAFE_WINDOW_OPEN_ENABLED;

describe("safeWindowOpen helpers", () => {
  let openSpy;

  beforeEach(() => {
    openSpy = jest.spyOn(window, "open").mockImplementation(() => null);
    isSafeWindowOpenEnabled.mockReset();
  });

  afterEach(() => {
    openSpy.mockRestore();
    if (snapshot === undefined) delete process.env.VITE_SAFE_WINDOW_OPEN_ENABLED;
    else process.env.VITE_SAFE_WINDOW_OPEN_ENABLED = snapshot;
  });

  describe("flag OFF parity", () => {
    beforeEach(() => {
      isSafeWindowOpenEnabled.mockReturnValue(false);
    });

    it("openQrLink uses legacy window.open without feature string", () => {
      expect(openQrLink("https://example.test/page")).toBe(true);
      expect(openSpy).toHaveBeenCalledWith("https://example.test/page", "_blank");
      expect(openSpy).toHaveBeenCalledTimes(1);

      openSpy.mockClear();
      expect(openQrLink("javascript:alert(1)")).toBe(true);
      expect(openSpy).toHaveBeenCalledWith("javascript:alert(1)", "_blank");
    });

    it("openResumeLink uses noopener,noreferrer legacy branch", () => {
      expect(openResumeLink("https://cdn.example.test/resume.pdf")).toBe(true);
      expect(openSpy).toHaveBeenCalledWith(
        "https://cdn.example.test/resume.pdf",
        "_blank",
        BLANK_TARGET_FEATURES
      );
    });
  });

  describe("flag ON sanitization", () => {
    beforeEach(() => {
      isSafeWindowOpenEnabled.mockReturnValue(true);
    });

    it.each([
      ["https://example.test/safe", "https://example.test/safe"],
      ["http://example.test/safe", "http://example.test/safe"],
      ["/portfolio/demo", "/portfolio/demo"],
    ])("opens safe URL %s", (input, expected) => {
      expect(openSanitizedInNewTab(input)).toBe(true);
      expect(openSpy).toHaveBeenLastCalledWith(expected, "_blank", BLANK_TARGET_FEATURES);
    });

    it.each([
      "javascript:alert(1)",
      "data:text/html,<script>alert(1)</script>",
      "vbscript:msgbox(1)",
      "file:///etc/passwd",
      "//evil.test/x",
      "",
    ])("blocks unsafe URL %s", (input) => {
      openSpy.mockClear();
      expect(openSanitizedInNewTab(input)).toBe(false);
      expect(openSpy).not.toHaveBeenCalled();
    });

    it("openQrLink blocks unsafe URLs", () => {
      expect(openQrLink("javascript:alert(1)")).toBe(false);
      expect(openSpy).not.toHaveBeenCalled();
    });

    it("openResumeLink blocks unsafe URLs", () => {
      expect(openResumeLink("data:text/html,evil")).toBe(false);
      expect(openSpy).not.toHaveBeenCalled();
    });
  });
});