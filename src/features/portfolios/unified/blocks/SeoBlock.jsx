import { useEffect } from "react";
import { applyPortfolioSeoMetadata } from "@/shared/config/portfolioPublicPerfA11y";
import { usePortfolioView } from "../context/PortfolioViewContext";

export default function SeoBlock({ template: _, ...data }) {
  const deferMetadata = usePortfolioView()?.deferSeoMetadata;

  useEffect(() => {
    if (deferMetadata) return;
    applyPortfolioSeoMetadata(data);
  }, [deferMetadata, data.siteTitle, data.metaDescription, data.keywords]);

  return null;
}