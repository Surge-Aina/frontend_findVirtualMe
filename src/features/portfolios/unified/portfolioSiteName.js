/** Single public-facing business / site label for nav, footer, and metadata. */
export function resolvePublicSiteName(portfolio) {
  if (!portfolio) return "Portfolio";
  const fromBusinessField = String(portfolio.businessName || "").trim();
  const sections = Array.isArray(portfolio.sections) ? portfolio.sections : [];
  const summary = sections.find((s) => s?.type === "summary");
  const hero = sections.find((s) => s?.type === "hero");
  const fromSummary = String(summary?.data?.name || "").trim();
  const fromHero = String(hero?.data?.title || hero?.data?.practiceName || "").trim();
  const fromTitle = String(portfolio.title || "").trim();
  return fromBusinessField || fromSummary || fromHero || fromTitle || "Portfolio";
}