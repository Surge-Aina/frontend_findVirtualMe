import { useContext } from "react";
import { Navigate } from "react-router-dom";
import { AuthContext } from "@/shared/context/AuthContext";
import { AccountContext } from "@/shared/context/AccountContext";
import {
  isBusinessAdminBuildEnabled,
  isBusinessAdminShellVisible,
} from "@/shared/config/businessAdmin";
import BusinessAdminShellUnavailable from "./BusinessAdminShellUnavailable";

export default function BusinessAdminRoute({ children }) {
  const { user, token, loading: authLoading } = useContext(AuthContext);
  const { activeAccount, loading: accountsLoading } = useContext(AccountContext);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (authLoading || accountsLoading || (token && user === null)) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12 text-slate-600 dark:text-neutral-300">Loading…</div>
    );
  }

  if (user?.role === "super_admin" && !isBusinessAdminBuildEnabled()) {
    return <Navigate to="/admin-choice" replace />;
  }

  if (!isBusinessAdminShellVisible({ user, activeAccount })) {
    return <BusinessAdminShellUnavailable />;
  }

  return children;
}