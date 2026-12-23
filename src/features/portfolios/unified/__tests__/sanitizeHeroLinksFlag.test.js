import { isSanitizeHeroLinksEnabled } from "../sanitizeHeroLinksFlag";

describe("isSanitizeHeroLinksEnabled", () => {
  it("is false unless VITE_SANITIZE_HERO_LINKS_ENABLED is exactly true", () => {
    expect(isSanitizeHeroLinksEnabled({})).toBe(false);
    expect(isSanitizeHeroLinksEnabled({ VITE_SANITIZE_HERO_LINKS_ENABLED: "" })).toBe(false);
    expect(isSanitizeHeroLinksEnabled({ VITE_SANITIZE_HERO_LINKS_ENABLED: "false" })).toBe(false);
    expect(isSanitizeHeroLinksEnabled({ VITE_SANITIZE_HERO_LINKS_ENABLED: "TRUE" })).toBe(false);
    expect(isSanitizeHeroLinksEnabled({ VITE_SANITIZE_HERO_LINKS_ENABLED: "true" })).toBe(true);
  });
});