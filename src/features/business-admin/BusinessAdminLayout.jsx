import { useContext } from "react";
import { NavLink, Outlet } from "react-router-dom";
import { AuthContext } from "@/shared/context/AuthContext";
import BusinessAdminWorkspacePicker from "./BusinessAdminWorkspacePicker";
import { getVisibleBusinessAdminNavItems, businessAdminHref } from "./registry";

export default function BusinessAdminLayout() {
  const { user } = useContext(AuthContext);
  const navItems = getVisibleBusinessAdminNavItems(import.meta.env, { user });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 flex flex-col lg:flex-row gap-8">
      <aside className="w-full lg:w-56 shrink-0">
        <header className="mb-6">
          <h1 className="text-lg font-semibold text-slate-800 dark:text-neutral-100">
            Business admin
          </h1>
          <p className="text-xs text-slate-500 dark:text-neutral-400 mt-1">
            Account operations and integrations
          </p>
          <div className="mt-4 border-t border-slate-200 dark:border-neutral-700 pt-4">
            <BusinessAdminWorkspacePicker />
          </div>
        </header>
        <nav className="flex flex-col gap-1" aria-label="Business admin">
          {navItems.map((item) =>
            item.navDisabled ? (
              <span
                key={item.id}
                className="rounded-lg px-3 py-2 text-sm font-medium text-slate-400 dark:text-neutral-500 cursor-not-allowed"
                aria-disabled="true"
              >
                {item.label}
              </span>
            ) : (
              <NavLink
                key={item.id}
                to={businessAdminHref(item.segment)}
                end={item.end === true}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-blue-600 text-white"
                      : "text-slate-700 dark:text-neutral-200 hover:bg-slate-100 dark:hover:bg-neutral-800"
                  }`
                }
              >
                {item.label}
              </NavLink>
            )
          )}
        </nav>
      </aside>
      <div className="flex-1 min-w-0">
        <Outlet />
      </div>
    </div>
  );
}