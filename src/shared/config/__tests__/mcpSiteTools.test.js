import { isMcpSiteToolsEnabled } from "../mcpSiteTools";

describe("mcpSiteTools config", () => {
  test("defaults off", () => {
    expect(isMcpSiteToolsEnabled({ VITE_MCP_SITE_TOOLS_ENABLED: undefined })).toBe(false);
    expect(isMcpSiteToolsEnabled({ VITE_MCP_SITE_TOOLS_ENABLED: "false" })).toBe(false);
  });

  test("enabled when env is true", () => {
    expect(isMcpSiteToolsEnabled({ VITE_MCP_SITE_TOOLS_ENABLED: "true" })).toBe(true);
  });
});