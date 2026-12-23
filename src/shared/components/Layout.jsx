import Navbar from "./Navbar";
import MaintenanceBanner from "./MaintenanceBanner";
import { useLocation } from "react-router-dom";
import { isSkipLinkEnabled } from "@/shared/config/skipLinkFlag";

/** Unified portfolio public view: /portfolios/view/:id (not /edit). */
const UNIFIED_PORTFOLIO_VIEW_RE = /^\/portfolios\/view\/[^/]+\/?$/;

const SKIP_LINK_CLASS =
  "sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-900 focus:shadow-md focus:outline-none focus:ring-2 focus:ring-blue-600 dark:focus:bg-neutral-900 dark:focus:text-neutral-100";

export default function Layout({ children }) {
  const location = useLocation();
  const isUnifiedPortfolioViewOnly = UNIFIED_PORTFOLIO_VIEW_RE.test(location.pathname);
  const showNavbar = !isUnifiedPortfolioViewOnly;
  const skipLinkOn = isSkipLinkEnabled();
  const mainClassName = skipLinkOn
    ? `min-h-screen w-full bg-white dark:bg-neutral-950 focus:outline-none ${showNavbar ? "pt-20" : ""}`
    : `min-h-screen w-full bg-white dark:bg-neutral-950 ${showNavbar ? "pt-20" : ""}`;

  return (
    <>
      {skipLinkOn ? (
        <a href="#main-content" className={SKIP_LINK_CLASS}>
          Skip to content
        </a>
      ) : null}
      {showNavbar && <Navbar />}
      {showNavbar && <MaintenanceBanner />}
      <main
        id={skipLinkOn ? "main-content" : undefined}
        tabIndex={skipLinkOn ? -1 : undefined}
        className={mainClassName}
      >
        {children}
      </main>
    </>
  );
}
