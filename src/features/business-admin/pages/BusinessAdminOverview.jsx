import { useContext } from "react";
import { AccountContext } from "@/shared/context/AccountContext";
import { AuthContext } from "@/shared/context/AuthContext";
import { isAccountTeamsEnabled } from "@/shared/config/accountTeams";
import { resolveWorkspaceDisplayName } from "@/shared/utils/accountDisplayName";
import { labelForAccountRole } from "../accountRoleLabels";

export default function BusinessAdminOverview() {
  const { user } = useContext(AuthContext);
  const { activeAccount, loading } = useContext(AccountContext);
  const teamsOn = isAccountTeamsEnabled();

  return (
    <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-neutral-700 space-y-4">
      <h2 className="text-xl font-semibold text-slate-800 dark:text-neutral-100">Overview</h2>
      {!teamsOn ? (
        <p className="text-sm text-slate-600 dark:text-neutral-400">
          Account teams are not enabled in this environment. Enable{" "}
          <code className="text-xs">VITE_ACCOUNT_TEAMS_ENABLED</code> to load workspace details.
        </p>
      ) : loading ? (
        <p className="text-sm text-slate-600 dark:text-neutral-400">Loading account…</p>
      ) : activeAccount ? (
        <dl className="grid gap-3 text-sm">
          <div>
            <dt className="text-slate-500 dark:text-neutral-400">Workspace</dt>
            <dd className="font-medium text-slate-800 dark:text-neutral-100">
              {resolveWorkspaceDisplayName(activeAccount, user)}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-neutral-400">Your role</dt>
            <dd className="font-medium text-slate-800 dark:text-neutral-100">
              {labelForAccountRole(activeAccount.role)}
            </dd>
          </div>
          <div>
            <dt className="text-slate-500 dark:text-neutral-400">Signed in as</dt>
            <dd className="text-slate-800 dark:text-neutral-100">{user?.email || user?.username}</dd>
          </div>
        </dl>
      ) : (
        <p className="text-sm text-slate-600 dark:text-neutral-400">
          No workspace selected. Use the account switcher to choose a workspace.
        </p>
      )}
    </section>
  );
}