import Navbar from "./Navbar";
import MaintenanceBanner from "./MaintenanceBanner";
import { useContext } from "react";
import { useLocation } from "react-router-dom";
import { AuthContext } from "@/shared/context/AuthContext";

/** Unified portfolio public view: /portfolios/view/:id (not /edit). */
const UNIFIED_PORTFOLIO_VIEW_RE = /^\/portfolios\/view\/[^/]+\/?$/;

export default function Layout({ children }) {
  const location = useLocation();
  const { loading: authLoading } = useContext(AuthContext);
  const isUnifiedPortfolioViewOnly = UNIFIED_PORTFOLIO_VIEW_RE.test(location.pathname);
  const showNavbar = !isUnifiedPortfolioViewOnly;

  if (showNavbar && authLoading) {
    return (
      <main
        className="min-h-screen w-full bg-white dark:bg-neutral-950 flex items-center justify-center"
        aria-busy="true"
        aria-live="polite"
      >
        <p className="text-sm text-slate-500 dark:text-neutral-400">Loading…</p>
      </main>
    );
  }

  return (
    <>
      {showNavbar && <Navbar />}
      {showNavbar && <MaintenanceBanner />}
      <main
        className={`min-h-screen w-full bg-white dark:bg-neutral-950 ${showNavbar ? "pt-20" : ""}`}
      >
        {children}
      </main>
    </>
  );
}
