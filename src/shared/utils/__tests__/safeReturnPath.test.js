import { isAuthReturnContinuityEnabled } from "@/shared/config/authReturnContinuity";
import {
  safeReturnPath,
  consumePostLoginPath,
  readPostLoginPath,
  readStoredAuthReturnPath,
  storePostLoginPath,
} from "../safeReturnPath";

jest.mock("@/shared/config/authReturnContinuity", () => ({
  isAuthReturnContinuityEnabled: jest.fn(() => false),
}));

describe("safeReturnPath", () => {
  test("accepts same-origin relative paths", () => {
    expect(safeReturnPath("/dashboard")).toBe("/dashboard");
    expect(safeReturnPath("/portfolios/view/abc")).toBe("/portfolios/view/abc");
    expect(safeReturnPath("/profile?tab=settings")).toBe("/profile?tab=settings");
  });

  test("rejects protocol-relative paths", () => {
    expect(safeReturnPath("//evil.example")).toBeNull();
    expect(safeReturnPath("/%2F%2Fevil.example")).toBeNull();
  });

  test("rejects backslash open redirects", () => {
    expect(safeReturnPath("/\\evil.example")).toBeNull();
    expect(safeReturnPath("/foo\\bar")).toBeNull();
  });

  test("rejects absolute URLs and non-strings", () => {
    expect(safeReturnPath("https://evil.example/path")).toBeNull();
    expect(safeReturnPath(null)).toBeNull();
    expect(safeReturnPath("")).toBeNull();
    expect(safeReturnPath("dashboard")).toBeNull();
  });

  test("rejects paths with whitespace", () => {
    expect(safeReturnPath("/foo bar")).toBeNull();
  });

  test("rejects ASCII control characters when continuity flag is on", () => {
    isAuthReturnContinuityEnabled.mockReturnValue(true);
    expect(safeReturnPath("/dashboard\u0007")).toBeNull();
    expect(safeReturnPath("/dashboard\u007f")).toBeNull();
    isAuthReturnContinuityEnabled.mockReturnValue(false);
    expect(safeReturnPath("/dashboard")).toBe("/dashboard");
  });
});

describe("readStoredAuthReturnPath", () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  test("returns null when nothing stored", () => {
    expect(readStoredAuthReturnPath()).toBeNull();
  });

  test("returns null when stored path is unsafe", () => {
    sessionStorage.setItem(
      "postLoginPath",
      JSON.stringify({ path: "//evil.example", exp: Date.now() + 60_000 })
    );
    expect(readStoredAuthReturnPath()).toBeNull();
  });
});

describe("readPostLoginPath", () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  test("returns /profile when nothing stored", () => {
    expect(readPostLoginPath()).toBe("/profile");
  });

  test("returns stored safe path without clearing session", () => {
    storePostLoginPath("/invite/accept?token=abc");
    expect(readPostLoginPath()).toBe("/invite/accept?token=abc");
    expect(sessionStorage.getItem("postLoginPath")).not.toBeNull();
  });

  test("falls back to /profile when stored path is unsafe", () => {
    sessionStorage.setItem(
      "postLoginPath",
      JSON.stringify({ path: "//evil.example", exp: Date.now() + 60_000 })
    );
    expect(readPostLoginPath()).toBe("/profile");
  });
});

describe("consumePostLoginPath", () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  test("returns /profile when nothing stored", () => {
    expect(consumePostLoginPath()).toBe("/profile");
  });

  test("returns stored safe path and clears session", () => {
    storePostLoginPath("/dashboard");
    expect(consumePostLoginPath()).toBe("/dashboard");
    expect(sessionStorage.getItem("postLoginPath")).toBeNull();
  });

  test("falls back to /profile when stored path is unsafe", () => {
    sessionStorage.setItem(
      "postLoginPath",
      JSON.stringify({ path: "//evil.example", exp: Date.now() + 60_000 })
    );
    expect(consumePostLoginPath()).toBe("/profile");
  });
});