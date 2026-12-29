import { Link } from "react-router-dom";
import { FaGlobeAmericas, FaRocket } from "react-icons/fa";
import {
  draftApprovalLabel,
  formatDraftSourceLabel,
} from "./portfolioDraftEditor";
import { portfolioSlugPublicUrl, validatePortfolioSlug } from "./portfolioSlugField";

export function PortfolioDraftBanner({
  portfolioId,
  draftsEnabled,
  hasUnpublishedDraft,
  draftSource,
  approvalState,
  publishing,
  onPublish,
  publishFlowEnabled = false,
  neverPublished = false,
  postPublishSlug = null,
  publicSlug = "",
}) {
  if (!draftsEnabled) return null;

  const approvalLabel = draftApprovalLabel(approvalState, draftSource);
  const sourceLabel = formatDraftSourceLabel(draftSource);
  const showAiPending =
    approvalState === "pending_owner" && (draftSource === "ai" || draftSource === "api");
  const publishFlowCopy = publishFlowEnabled && neverPublished;
  const slugValidation = publishFlowEnabled ? validatePortfolioSlug(publicSlug) : null;
  const publicLiveUrl =
    publishFlowEnabled && slugValidation?.valid ? portfolioSlugPublicUrl(slugValidation.normalized) : null;
  const postPublishUrl =
    publishFlowEnabled && postPublishSlug
      ? portfolioSlugPublicUrl(postPublishSlug)
      : null;

  let headline = hasUnpublishedDraft ? "Draft — not live yet" : "Draft mode — saves update your draft";
  if (publishFlowCopy) {
    headline = hasUnpublishedDraft
      ? "Draft — not live yet (never published)"
      : "Never published — your site is not live yet";
  }

  return (
    <div className="border-b border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/30">
      <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0 space-y-1">
          <p className="text-sm font-semibold text-amber-900 dark:text-amber-100">
            {headline}
          </p>
          {publishFlowCopy ? (
            <p className="text-xs text-amber-900 dark:text-amber-100">
              Set a public address on the Publish tab, then publish when you are ready. Until the first
              publish, visitors cannot see this site.
            </p>
          ) : null}
          {postPublishUrl ? (
            <p className="text-xs text-emerald-800 dark:text-emerald-200">
              Published — open your live site at{" "}
              <a
                href={postPublishUrl}
                className="font-mono underline font-medium"
                target="_blank"
                rel="noopener noreferrer"
              >
                {postPublishUrl.replace(/^https?:\/\//, "")}
              </a>
              .
            </p>
          ) : null}
          <p className="text-xs text-amber-800/90 dark:text-amber-200/80">
            {publishFlowEnabled && neverPublished
              ? "This site has not been published yet. Visitors cannot see it until you publish."
              : "Visitors still see the last published version until you publish."}
            <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-white/70 dark:bg-neutral-900/50 px-2 py-0.5 text-[11px] font-medium text-amber-900 dark:text-amber-100">
              Source: {sourceLabel}
              {approvalLabel ? ` · ${approvalLabel}` : ""}
            </span>
          </p>
          {showAiPending ? (
            <p className="text-xs text-amber-900 dark:text-amber-100">
              Review this {draftSource === "api" ? "API" : "AI"}-proposed draft, then publish when
              you are ready.
            </p>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {publicLiveUrl ? (
            <a
              href={publicLiveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-amber-300 dark:border-amber-800 bg-white dark:bg-neutral-900 text-amber-900 dark:text-amber-100 text-sm hover:bg-amber-100/50 dark:hover:bg-neutral-800"
            >
              <FaGlobeAmericas className="shrink-0" />
              View live site
            </a>
          ) : (
            <Link
              to={`/portfolios/view/${portfolioId}`}
              className="inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-amber-300 dark:border-amber-800 bg-white dark:bg-neutral-900 text-amber-900 dark:text-amber-100 text-sm hover:bg-amber-100/50 dark:hover:bg-neutral-800"
            >
              <FaGlobeAmericas className="shrink-0" />
              View live site
            </Link>
          )}
          <button
            type="button"
            onClick={onPublish}
            disabled={publishing}
            aria-label="Publish draft to live site"
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-amber-600 text-white text-sm font-medium hover:bg-amber-700 disabled:opacity-50"
          >
            <FaRocket className="shrink-0" />
            {publishing ? "Publishing..." : "Publish"}
          </button>
        </div>
      </div>
    </div>
  );
}