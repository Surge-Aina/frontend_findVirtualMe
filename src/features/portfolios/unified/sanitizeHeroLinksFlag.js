/** Gate Hero CTA link sanitization in HeroBlock. */
export function isSanitizeHeroLinksEnabled(env = import.meta.env) {
  return String(env.VITE_SANITIZE_HERO_LINKS_ENABLED || "") === "true";
}