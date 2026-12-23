import { isSkipLinkEnabled } from "../skipLinkFlag";

describe("skipLinkFlag", () => {
  it("is false unless VITE_SKIP_LINK_ENABLED is exactly true", () => {
    expect(isSkipLinkEnabled({})).toBe(false);
    expect(isSkipLinkEnabled({ VITE_SKIP_LINK_ENABLED: "" })).toBe(false);
    expect(isSkipLinkEnabled({ VITE_SKIP_LINK_ENABLED: "false" })).toBe(false);
    expect(isSkipLinkEnabled({ VITE_SKIP_LINK_ENABLED: "TRUE" })).toBe(false);
    expect(isSkipLinkEnabled({ VITE_SKIP_LINK_ENABLED: "1" })).toBe(false);
    expect(isSkipLinkEnabled({ VITE_SKIP_LINK_ENABLED: "true" })).toBe(true);
  });
});