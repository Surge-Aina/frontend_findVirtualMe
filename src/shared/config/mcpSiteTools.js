export function isMcpSiteToolsEnabled(env = import.meta.env) {
  return env.VITE_MCP_SITE_TOOLS_ENABLED === "true";
}