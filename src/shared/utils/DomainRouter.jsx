import { useCallback, useEffect, useRef, useState } from 'react';
import { Routes, Route, Outlet } from 'react-router-dom';
import axios from 'axios';
import WidgetOverlay from '@/features/portfolios/unified/WidgetOverlay/WidgetOverlay.jsx';
import { PortfolioProvider } from '../context/PortfolioContext.jsx';
import PortfolioRenderer from '@/features/portfolios/unified/PortfolioRenderer.jsx';
import PortfolioEditor from '@/features/portfolios/unified/PortfolioEditor.jsx';
import MyAccountLayout from '@/features/portfolio-users/MyAccountLayout.jsx';
import ProfileTab from '@/features/portfolio-users/tabs/ProfileTab.jsx';
import HistoryTab from '@/features/portfolio-users/tabs/HistoryTab.jsx';
import BookingsTab from '@/features/portfolio-users/tabs/BookingsTab.jsx';
import { portfolioApi } from '../api/portfolioApi.js';
import { getBrowserHostname } from './windowHost.js';
import { isFindVirtualPortfolioSubdomain, isPlatformHost } from './platformHosts.js';
import { logApiError } from "@/shared/api/safeLog";
import { isDomainSiteRetryEnabled } from "@/shared/config/domainSiteRetry.js";

function WidgetOverlayWrapper() {
  return (
    <>
      <WidgetOverlay />
      <Outlet />
    </>
  );
}

function isAxiosStatus(err, code) {
  return err?.response?.status === code;
}

function isRetryableDomainFailure(err) {
  if (!axios.isAxiosError(err)) return true;
  const status = err.response?.status;
  if (status == null) return true;
  if (status === 429) return true;
  return status >= 500;
}

const ERROR_COPY = {
  not_found: 'This domain is not connected to a portfolio.',
  portfolio_unavailable: 'This portfolio is not available.',
  network: 'Could not load this site. Please try again later.',
};

function DomainErrorScreen({ kind, showRetry, onRetry, retryPending = false }) {
  const message = ERROR_COPY[kind] ?? ERROR_COPY.network;
  const canRetry = showRetry && kind === "network" && typeof onRetry === "function";

  return (
    <div className="flex flex-col items-center justify-center min-h-screen px-6 text-center text-gray-700">
      <p className="text-lg max-w-md" role={showRetry ? "alert" : undefined}>
        {message}
      </p>
      {canRetry ? (
        <button
          type="button"
          className="mt-6 inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          onClick={onRetry}
          disabled={retryPending}
        >
          {retryPending ? "Retrying…" : "Try again"}
        </button>
      ) : null}
    </div>
  );
}

function DomainRouter({ children }) {
  const siteRetry = isDomainSiteRetryEnabled();
  const [domainRoute, setDomainRoute] = useState(null);
  const [portfolioData, setPortfolioData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [retryToken, setRetryToken] = useState(0);
  const [retryPending, setRetryPending] = useState(false);
  const retryTimerRef = useRef(null);

  const handleRetry = useCallback(() => {
    if (!siteRetry || retryPending) return;
    const delayMs = Math.min(8000, 500 * 2 ** Math.min(retryToken, 4));
    setRetryPending(true);
    if (retryTimerRef.current != null) {
      window.clearTimeout(retryTimerRef.current);
    }
    retryTimerRef.current = window.setTimeout(() => {
      retryTimerRef.current = null;
      setRetryPending(false);
      setRetryToken((n) => n + 1);
    }, delayMs);
  }, [retryPending, retryToken, siteRetry]);

  useEffect(
    () => () => {
      if (retryTimerRef.current != null) {
        window.clearTimeout(retryTimerRef.current);
      }
    },
    []
  );

  useEffect(() => {
    let cancelled = false;

    const checkDomain = async () => {
      setLoadError(null);
      setDomainRoute(null);
      setPortfolioData(null);
      setLoading(true);

      const hostname = getBrowserHostname();
      const platformHostsEnv = import.meta.env.VITE_PLATFORM_HOSTS;

      // Apex, www, localhost, *.vercel.app, and VITE_PLATFORM_HOSTS skip lookup.
      if (isPlatformHost(hostname, platformHostsEnv)) {
        if (!cancelled) setLoading(false);
        return;
      }

      // {slug}.findvirtual.me stays on portfolio routing. Other unknown hosts
      // fall through to the platform site when lookup 404s or errors.
      const portfolioSubdomain = isFindVirtualPortfolioSubdomain(hostname, platformHostsEnv);

      /** Backend API is on another host (e.g. localhost:5000), so Host header there is not the site hostname. */
      const portfolioDomainHeaders = { 'X-Portfolio-Domain-Host': hostname };

      try {
        const response = await axios.get(
          `${import.meta.env.VITE_BACKEND_API}/api/domains/router/lookup?domain=${hostname}`
        );
        const portfolioId = response.data?.portfolioId;
        if (!portfolioId) {
          if (portfolioSubdomain && !cancelled) setLoadError("not_found");
          return;
        }

        try {
          const portfolioRes = await portfolioApi.getById(portfolioId, {
            headers: portfolioDomainHeaders,
          });
          if (cancelled) return;
          setDomainRoute(response.data);
          setPortfolioData(portfolioRes.data);
        } catch (err) {
          if (cancelled) return;
          if (axios.isAxiosError(err) && (isAxiosStatus(err, 404) || isAxiosStatus(err, 403))) {
            setLoadError("portfolio_unavailable");
            return;
          }
          logApiError(err, "Portfolio load failed");
          setLoadError("network");
        }
      } catch (err) {
        if (cancelled) return;
        if (axios.isAxiosError(err) && isAxiosStatus(err, 404)) {
          if (portfolioSubdomain) setLoadError("not_found");
          return;
        }
        logApiError(err, "Domain lookup failed");
        if (siteRetry && isRetryableDomainFailure(err)) {
          setLoadError("network");
          return;
        }
        if (portfolioSubdomain) setLoadError("network");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    checkDomain();
    return () => {
      cancelled = true;
    };
  }, [retryToken]);

  if (loading) {
    if (siteRetry) {
      return (
        <div
          className="flex items-center justify-center min-h-screen"
          role="status"
          aria-live="polite"
        >
          <span className="sr-only">Loading site</span>
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
        </div>
      );
    }
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
      </div>
    );
  }

  if (loadError) {
    return (
      <DomainErrorScreen
        kind={loadError}
        showRetry={siteRetry}
        onRetry={handleRetry}
        retryPending={retryPending}
      />
    );
  }

  if (domainRoute && portfolioData) {
    return (
      <PortfolioProvider
        initialPortfolioId={domainRoute.portfolioId}
        initialPortfolioType={portfolioData.template}
        isCustomDomain={true}
      >
        <Routes>
          <Route path="/" element={<WidgetOverlayWrapper />}>
            <Route index element={<PortfolioRenderer portfolioData={portfolioData} />} />
            <Route path="edit" element={<PortfolioEditor portfolioData={portfolioData} />} />
          </Route>
          <Route path="my-account" element={<MyAccountLayout mode="custom-domain" />}>
            <Route index element={<ProfileTab />} />
            <Route path="history" element={<HistoryTab />} />
            <Route path="bookings" element={<BookingsTab />} />
          </Route>
        </Routes>
      </PortfolioProvider>
    );
  }

  return children;
}

export default DomainRouter;
