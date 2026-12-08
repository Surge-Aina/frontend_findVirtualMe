import { Link } from "react-router-dom";

export default function BusinessAdminShellUnavailable() {
  return (
    <div className="max-w-lg mx-auto px-4 py-16 text-center">
      <h1 className="text-xl font-semibold text-slate-800 dark:text-neutral-100 mb-3">
        Business admin isn’t available for this workspace
      </h1>
      <p className="text-sm text-slate-600 dark:text-neutral-400 mb-6">
        The business admin shell is only enabled for selected workspaces. Switch to another account or
        continue editing your site from the dashboard.
      </p>
      <Link
        to="/dashboard"
        className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
      >
        Back to dashboard
      </Link>
    </div>
  );
}