import { createContext, useContext, useMemo } from "react";
import { isPortfolioPublicPerfA11yEnabled } from "@/shared/config/portfolioPublicPerfA11y";
import { isPublicViewCurrentContentEnabled } from "@/shared/config/publicViewCurrentContent";
import { findFirstVisibleSectionByType } from "../portfolioSectionVisibility";

const PortfolioViewContext = createContext(null);

/**
 * Read-only context for v2 portfolio view pages (renderer + blocks).
 * Provides portfolioId, template, owner id, and top-level social links for blocks.
 */
export function PortfolioViewProvider({ children, portfolio }) {
  const value = useMemo(() => {
    if (!portfolio) return null;
    const sections = portfolio.sections || [];
    const pickSection = (type) =>
      isPublicViewCurrentContentEnabled()
        ? findFirstVisibleSectionByType(sections, type)
        : sections.find((s) => s.type === type);
    const summarySection = pickSection("summary");
    const servicesSection = pickSection("services");
    const contactSection = pickSection("contact");
    const seoSection = pickSection("seo");
    return {
      portfolioId: portfolio._id,
      template: portfolio.template,
      ownerId: portfolio.owner,
      title: portfolio.title,
      socialLinks: portfolio.socialLinks || {},
      summaryData: summarySection?.data || {},
      contactData: contactSection?.data || {},
      servicesItems: servicesSection?.data?.items || [],
      seoData: seoSection?.data || null,
      deferSeoMetadata: isPortfolioPublicPerfA11yEnabled(),
    };
  }, [portfolio]);

  return (
    <PortfolioViewContext.Provider value={value}>{children}</PortfolioViewContext.Provider>
  );
}

export function usePortfolioView() {
  return useContext(PortfolioViewContext);
}
