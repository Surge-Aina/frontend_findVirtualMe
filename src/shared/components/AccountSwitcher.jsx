import { useContext } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "@/shared/context/AuthContext";
import { AccountContext } from "@/shared/context/AccountContext";
import { isAccountTeamsEnabled } from "@/shared/config/accountTeams";
import { resolveWorkspaceDisplayName } from "@/shared/utils/accountDisplayName";

const NAV_LINK_CLASS =
  "text-sm text-slate-700 dark:text-neutral-200 hover:text-blue-600 dark:hover:text-blue-400 whitespace-nowrap";

export default function AccountSwitcher() {
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const { accounts, activeAccountId, setActiveAccountId, activeAccount, loading } =
    useContext(AccountContext);

  if (!isAccountTeamsEnabled() || !user || user.role === "super_admin") {
    return null;
  }

  if (loading && !accounts.length) {
    return (
      <span
        className="inline-flex min-w-[11rem] h-9 items-center shrink-0"
        aria-label="Loading workspace"
        aria-busy="true"
      />
    );
  }

  if (!accounts.length) {
    return null;
  }

  const workspaceName = resolveWorkspaceDisplayName(
    activeAccount || accounts[0],
    user
  );

  return (
    <div className="flex items-center gap-2 min-w-[11rem] shrink-0 text-sm">
      {accounts.length > 1 ? (
        <select
          aria-label="Active account"
          value={activeAccountId || ""}
          onChange={(e) => setActiveAccountId(e.target.value)}
          className="rounded-lg border border-slate-200 dark:border-neutral-600 bg-white/80 dark:bg-neutral-900 px-2 py-1.5 text-sm text-slate-800 dark:text-neutral-200 max-w-[10rem]"
        >
          {accounts.map((account) => (
            <option key={account.id} value={account.id}>
              {resolveWorkspaceDisplayName(account, user)}
            </option>
          ))}
        </select>
      ) : (
        <Link to="/team" className={NAV_LINK_CLASS} title="Workspace settings">
          {workspaceName}
        </Link>
      )}
      {activeAccount?.role === "account_admin" ? (
        <button type="button" onClick={() => navigate("/team")} className={NAV_LINK_CLASS}>
          Team
        </button>
      ) : null}
    </div>
  );
}