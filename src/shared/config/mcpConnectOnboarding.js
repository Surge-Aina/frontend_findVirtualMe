/** When FEATURE_MCP_CONNECT_ONBOARDING_ENABLED is exactly "true", developer MCP connect UI shows guided onboarding. */
export function isMcpConnectOnboardingEnabled(env = import.meta.env) {
  return String(env?.FEATURE_MCP_CONNECT_ONBOARDING_ENABLED || "") === "true";
}

/** Read-only scopes pre-selected when opening API Keys from Connect your AI (?mcp=1). */
export const MCP_CONNECT_READ_ONLY_SCOPES = ["sites:read", "profile:read"];

/** Scopes applied by the AI editing preset (includes draft edits and publish). */
export const MCP_CONNECT_EDITING_PRESET_SCOPES = ["sites:read", "profile:read", "sites:write"];

/** @deprecated Use MCP_CONNECT_EDITING_PRESET_SCOPES */
export const MCP_CONNECT_RECOMMENDED_SCOPES = MCP_CONNECT_EDITING_PRESET_SCOPES;

export const MCP_CONNECT_SUGGESTED_KEY_NAME = "MCP connector";