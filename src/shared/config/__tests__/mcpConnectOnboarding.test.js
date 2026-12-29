import {
  isMcpConnectOnboardingEnabled,
  MCP_CONNECT_EDITING_PRESET_SCOPES,
  MCP_CONNECT_READ_ONLY_SCOPES,
} from "../mcpConnectOnboarding";

describe("mcpConnectOnboarding flag", () => {
  it("is false unless FEATURE_MCP_CONNECT_ONBOARDING_ENABLED is exactly true", () => {
    expect(isMcpConnectOnboardingEnabled({})).toBe(false);
    expect(isMcpConnectOnboardingEnabled({ FEATURE_MCP_CONNECT_ONBOARDING_ENABLED: "" })).toBe(false);
    expect(isMcpConnectOnboardingEnabled({ FEATURE_MCP_CONNECT_ONBOARDING_ENABLED: "false" })).toBe(false);
    expect(isMcpConnectOnboardingEnabled({ FEATURE_MCP_CONNECT_ONBOARDING_ENABLED: "TRUE" })).toBe(false);
    expect(isMcpConnectOnboardingEnabled({ FEATURE_MCP_CONNECT_ONBOARDING_ENABLED: "true" })).toBe(true);
  });

  it("exposes read-only and editing preset scope lists", () => {
    expect(MCP_CONNECT_READ_ONLY_SCOPES).toEqual(["sites:read", "profile:read"]);
    expect(MCP_CONNECT_EDITING_PRESET_SCOPES).toEqual(["sites:read", "profile:read", "sites:write"]);
  });
});