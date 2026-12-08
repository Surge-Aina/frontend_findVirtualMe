import { useContext } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AuthContext } from "@/shared/context/AuthContext";
import { AccountContext } from "@/shared/context/AccountContext";
import { isBusinessAdminShellVisible } from "@/shared/config/businessAdmin";
import { BUSINESS_ADMIN_BASE_PATH, isBusinessAdminPath } from "./registry";

export default function BusinessAdminModeSwitch() {
  const { user, token } = useContext(AuthContext);
  const { activeAccount } = useContext(AccountContext);
  const location = useLocation();
  const navigate = useNavigate();

  if (
    user?.role === "super_admin" ||
    !isBusinessAdminShellVisible({ user, activeAccount }) ||
    !token ||
    !user
  ) {
    return null;
  }

  const inBusiness = isBusinessAdminPath(location.pathname);
  const baseClass =
    "px-3 py-1.5 text-sm font-medium rounded-lg transition border";
  const activeClass =
    "bg-blue-600 text-white border-blue-600";
  const inactiveClass =
    "bg-white dark:bg-neutral-800 text-slate-700 dark:text-neutral-200 border-slate-200 dark:border-neutral-600 hover:bg-slate-50 dark:hover:bg-neutral-700";

  return (
    <div
      className="flex items-center gap-1 rounded-xl border border-slate-200 dark:border-neutral-600 p-1 bg-slate-100/80 dark:bg-neutral-900/80"
      role="tablist"
      aria-label="Dashboard mode"
    >
      <button
        type="button"
        role="tab"
        aria-selected={!inBusiness}
        className={`${baseClass} ${!inBusiness ? activeClass : inactiveClass}`}
        onClick={() => navigate("/dashboard")}
      >
        Website
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={inBusiness}
        className={`${baseClass} ${inBusiness ? activeClass : inactiveClass}`}
        onClick={() => navigate(BUSINESS_ADMIN_BASE_PATH)}
      >
        Business admin
      </button>
    </div>
  );
}