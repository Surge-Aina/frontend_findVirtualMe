import { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "@/shared/context/AuthContext";
import { AccountContext } from "@/shared/context/AccountContext";
import { resolveWorkspaceDisplayName } from "@/shared/utils/accountDisplayName";

export default function BusinessAdminWorkspacePicker() {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { accounts, activeAccountId, setActiveAccountId, activeAccount, loading } =
    useContext(AccountContext);

  if (loading && !accounts.length) {
    return (
      <p className="text-sm text-slate-500 dark:text-neutral-400" aria-busy="true">
        Loading workspace…
      </p>
    );
  }

  if (!accounts.length) {
    return (
      <p className="text-sm text-slate-500 dark:text-neutral-400">No workspace linked to your account.</p>
    );
  }

  const displayName = resolveWorkspaceDisplayName(activeAccount, user);

  return (
    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
      <label className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-neutral-400 shrink-0">
        Workspace
      </label>
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 min-w-0 flex-1">
        {accounts.length > 1 ? (
          <select
            aria-label="Active workspace"
            value={activeAccountId || ""}
            onChange={(e) => setActiveAccountId(e.target.value)}
            className="w-full sm:min-w-[14rem] sm:max-w-xs rounded-lg border border-slate-200 dark:border-neutral-600 bg-white dark:bg-neutral-900 px-3 py-2 text-sm font-medium text-slate-800 dark:text-neutral-100"
          >
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {resolveWorkspaceDisplayName(account, user)}
              </option>
            ))}
          </select>
        ) : (
          <span className="text-sm font-semibold text-slate-800 dark:text-neutral-100 truncate">
            {displayName}
          </span>
        )}
        {activeAccount?.role === "account_admin" ? (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate("/team")}
              className="text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline whitespace-nowrap"
            >
              Team settings
            </button>
            <span className="text-slate-300 dark:text-neutral-600 hidden sm:inline" aria-hidden>
              ·
            </span>
            <Link
              to="/team"
              className="text-sm text-slate-600 dark:text-neutral-400 hover:text-blue-600 dark:hover:text-blue-400 whitespace-nowrap"
            >
              Members
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}