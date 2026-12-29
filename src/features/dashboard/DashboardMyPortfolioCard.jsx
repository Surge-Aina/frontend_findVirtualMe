import { Link } from "react-router-dom";
import { getPortfolioCardPath } from "@/shared/utils/useHandleCardClick";

function LegacyMyPortfolioCard({
  portfolio,
  displayName,
  typeLabel,
  isPublic,
  onCardClick,
  onToggleVisibility,
  onEdit,
  onDelete,
}) {
  return (
    <div
      className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 cursor-pointer relative border border-transparent dark:border-neutral-700"
      onClick={() => onCardClick(portfolio)}
    >
      <div
        onClick={(event) => {
          event.stopPropagation();
          onToggleVisibility(portfolio);
        }}
        className={`absolute top-4 right-4 h-6 w-16 overflow-hidden rounded-full cursor-pointer transition-colors duration-300 ${
          isPublic ? "bg-blue-600" : "bg-gray-300"
        }`}
      >
        <div
          className={`absolute inset-y-0 left-0 flex w-3/4 items-center justify-center rounded-full bg-gray-900 px-0.5 text-center text-[10px] font-medium leading-none text-white shadow-sm ring-1 ring-black/20 transition-transform duration-300 dark:ring-white/10 ${
            isPublic ? "translate-x-4" : "translate-x-0"
          }`}
        >
          {isPublic ? "public" : "private"}
        </div>
      </div>

      <div className="mt-8 mb-2 inline-flex rounded-full bg-slate-100 dark:bg-neutral-800 text-slate-700 dark:text-neutral-300 px-3 py-1 text-xs font-semibold">
        {typeLabel}
      </div>
      <div className="text-slate-800 dark:text-neutral-100 font-semibold min-h-[3rem]">{displayName}</div>
      <div className="text-slate-400 dark:text-neutral-500 text-xs truncate mt-2">{portfolio._id}</div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onEdit(portfolio);
          }}
          className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 transition-colors text-sm"
        >
          Edit
        </button>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onDelete(portfolio);
          }}
          className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700 transition-colors text-sm"
        >
          Delete
        </button>
      </div>
    </div>
  );
}

function AccessibleMyPortfolioCard({
  portfolio,
  displayName,
  typeLabel,
  isPublic,
  visibilityPending,
  onCardClick: _onCardClick,
  onToggleVisibility,
  onEdit,
  onDelete,
}) {
  const visibilityLabel = isPublic ? "public" : "private";
  const cardPath = getPortfolioCardPath(portfolio) || `/portfolios/view/${portfolio._id}`;

  return (
    <div className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 relative border border-transparent dark:border-neutral-700">
      <button
        type="button"
        role="switch"
        aria-checked={isPublic}
        disabled={visibilityPending}
        onClick={(event) => {
          event.stopPropagation();
          onToggleVisibility(portfolio);
        }}
        aria-label={`${visibilityLabel} visibility for portfolio ${displayName}`}
        className={`absolute top-4 right-4 h-6 w-16 overflow-hidden rounded-full cursor-pointer transition-colors duration-300 disabled:opacity-60 ${
          isPublic ? "bg-blue-600" : "bg-gray-300"
        }`}
      >
        <span
          className={`absolute inset-y-0 left-0 flex w-3/4 items-center justify-center rounded-full bg-gray-900 px-0.5 text-center text-[10px] font-medium leading-none text-white shadow-sm ring-1 ring-black/20 transition-transform duration-300 dark:ring-white/10 ${
            isPublic ? "translate-x-4" : "translate-x-0"
          }`}
        >
          {visibilityLabel}
        </span>
      </button>

      <div className="mt-8 mb-2 inline-flex rounded-full bg-slate-100 dark:bg-neutral-800 text-slate-700 dark:text-neutral-300 px-3 py-1 text-xs font-semibold">
        {typeLabel}
      </div>
      <Link
        to={cardPath}
        onClick={(event) => event.stopPropagation()}
        className="text-slate-800 dark:text-neutral-100 font-semibold min-h-[3rem] block hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded"
      >
        {displayName}
      </Link>
      <div className="text-slate-400 dark:text-neutral-500 text-xs truncate mt-2">{portfolio._id}</div>

      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onEdit(portfolio);
          }}
          className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 transition-colors text-sm"
          aria-label={`Edit ${displayName}`}
        >
          {`Edit ${displayName}`}
        </button>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onDelete(portfolio);
          }}
          className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700 transition-colors text-sm"
          aria-label={`Delete ${displayName}`}
        >
          {`Delete ${displayName}`}
        </button>
        <Link
          to={`/profile?tab=Domain%20Management&portfolioId=${portfolio._id}`}
          onClick={(event) => event.stopPropagation()}
          className="px-4 py-2 rounded border border-slate-300 dark:border-neutral-600 text-slate-800 dark:text-neutral-100 hover:bg-slate-50 dark:hover:bg-neutral-800 transition-colors text-sm inline-flex items-center"
          aria-label={`Domain ${displayName}`}
        >
          {`Domain ${displayName}`}
        </Link>
      </div>
    </div>
  );
}

export default function DashboardMyPortfolioCard(props) {
  if (props.enhancedA11y) {
    return <AccessibleMyPortfolioCard {...props} />;
  }
  return <LegacyMyPortfolioCard {...props} />;
}