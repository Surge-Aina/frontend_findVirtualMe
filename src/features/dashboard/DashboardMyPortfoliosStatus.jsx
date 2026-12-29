import { Link } from "react-router-dom";

export function DashboardMyPortfoliosLoadingStatus() {
  return (
    <div
      role="status"
      className="col-span-full text-center py-8 text-slate-600 dark:text-neutral-300 text-sm"
    >
      Loading your portfolios…
    </div>
  );
}

export function DashboardMyPortfoliosLoadError({ onRetry }) {
  return (
    <div
      role="alert"
      className="col-span-full rounded-2xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 p-6 text-center space-y-3"
    >
      <p className="text-sm text-red-800 dark:text-red-200">We could not load your portfolios. Try again.</p>
      <button
        type="button"
        onClick={onRetry}
        className="rounded-lg bg-red-700 text-white px-4 py-2 text-sm font-medium hover:bg-red-800"
      >
        Retry
      </button>
    </div>
  );
}

export function DashboardFirstRunEmptyState() {
  return (
    <div className="col-span-full rounded-2xl border border-slate-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 p-8 text-center space-y-4">
      <p className="text-slate-700 dark:text-neutral-200 text-sm max-w-lg mx-auto">
        Your free plan includes one portfolio. Create a site here, connect your own AI assistant to edit it, or
        attach a custom domain when you are ready.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-4 text-sm">
        <Link to="/developers/connect-ai" className="text-blue-600 dark:text-blue-400 font-medium hover:underline">
          Connect an AI assistant
        </Link>
        <Link
          to="/profile?tab=Domain%20Management"
          className="text-blue-600 dark:text-blue-400 font-medium hover:underline"
        >
          Domain Management
        </Link>
      </div>
    </div>
  );
}