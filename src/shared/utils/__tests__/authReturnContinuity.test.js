import { isAuthReturnContinuityEnabled } from "@/shared/config/authReturnContinuity";
import {
  destinationAfterAuth,
  destinationAfterSignup,
  readReturnToFromWindowSearch,
} from "../authReturnContinuity";
import { storePostLoginPath } from "../safeReturnPath";

jest.mock("@/shared/config/authReturnContinuity", () => ({
  isAuthReturnContinuityEnabled: jest.fn(() => false),
}));

describe("destinationAfterAuth", () => {
  beforeEach(() => {
    sessionStorage.clear();
    isAuthReturnContinuityEnabled.mockReturnValue(false);
  });

  it("uses /dashboard when the flag is off and returnTo is empty", () => {
    expect(destinationAfterAuth(null)).toBe("/dashboard");
  });

  it("uses stored path when enabled, otherwise /dashboard (not /profile)", () => {
    isAuthReturnContinuityEnabled.mockReturnValue(true);
    expect(destinationAfterAuth(null)).toBe("/dashboard");
    storePostLoginPath("/invite/accept");
    expect(destinationAfterAuth(null)).toBe("/invite/accept");
    expect(sessionStorage.getItem("postLoginPath")).toBeNull();
  });

  it("prefers returnTo query over stored path", () => {
    isAuthReturnContinuityEnabled.mockReturnValue(true);
    storePostLoginPath("/stored");
    expect(destinationAfterAuth("/dashboard")).toBe("/dashboard");
  });
});

describe("destinationAfterSignup", () => {
  beforeEach(() => {
    sessionStorage.clear();
    isAuthReturnContinuityEnabled.mockReturnValue(false);
  });

  it("uses /dashboard when the flag is off", () => {
    expect(destinationAfterSignup({ returnTo: "/invite/accept" })).toBe("/dashboard");
  });

  it("uses /dashboard for embedded signup", () => {
    isAuthReturnContinuityEnabled.mockReturnValue(true);
    expect(destinationAfterSignup({ returnTo: "/invite/accept", embedded: true })).toBe("/dashboard");
  });

  it("prefers a safe query path, then stored path, then dashboard when enabled", () => {
    isAuthReturnContinuityEnabled.mockReturnValue(true);
    storePostLoginPath("/stored/path");
    expect(destinationAfterSignup({ returnTo: "/invite/accept" })).toBe("/invite/accept");
    expect(sessionStorage.getItem("postLoginPath")).toBeNull();

    storePostLoginPath("/stored/path");
    expect(destinationAfterSignup({ returnTo: null })).toBe("/stored/path");
    expect(sessionStorage.getItem("postLoginPath")).toBeNull();
  });

  it("sends invalid query destinations to /dashboard and clears storage", () => {
    isAuthReturnContinuityEnabled.mockReturnValue(true);
    storePostLoginPath("/stored/path");
    expect(destinationAfterSignup({ returnTo: "//evil.example" })).toBe("/dashboard");
    expect(sessionStorage.getItem("postLoginPath")).toBeNull();
  });
});

describe("readReturnToFromWindowSearch", () => {
  beforeEach(() => {
    isAuthReturnContinuityEnabled.mockReturnValue(false);
  });

  it("returns null when the flag is off", () => {
    window.history.replaceState({}, "", "/signup?returnTo=%2Fdashboard");
    expect(readReturnToFromWindowSearch()).toBeNull();
  });

  it("reads returnTo from window.location.search when enabled", () => {
    isAuthReturnContinuityEnabled.mockReturnValue(true);
    window.history.replaceState({}, "", "/signup?returnTo=%2Finvite%2Faccept");
    expect(readReturnToFromWindowSearch()).toBe("/invite/accept");
  });
});