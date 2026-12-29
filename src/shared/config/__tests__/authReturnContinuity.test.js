import { isAuthReturnContinuityEnabled } from "../authReturnContinuity";

describe("FEATURE_AUTH_RETURN_CONTINUITY_ENABLED", () => {
  it("is false unless FEATURE_AUTH_RETURN_CONTINUITY_ENABLED is exactly true", () => {
    expect(isAuthReturnContinuityEnabled({})).toBe(false);
    expect(isAuthReturnContinuityEnabled({ FEATURE_AUTH_RETURN_CONTINUITY_ENABLED: "" })).toBe(false);
    expect(isAuthReturnContinuityEnabled({ FEATURE_AUTH_RETURN_CONTINUITY_ENABLED: "false" })).toBe(false);
    expect(isAuthReturnContinuityEnabled({ FEATURE_AUTH_RETURN_CONTINUITY_ENABLED: "TRUE" })).toBe(false);
    expect(isAuthReturnContinuityEnabled({ FEATURE_AUTH_RETURN_CONTINUITY_ENABLED: "true" })).toBe(true);
  });
});
