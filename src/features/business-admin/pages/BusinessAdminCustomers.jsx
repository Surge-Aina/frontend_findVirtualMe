import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { AccountContext } from "@/shared/context/AccountContext";
import { isAccountTeamsEnabled } from "@/shared/config/accountTeams";
import { isSharedAdminCustomersModuleEnabled } from "@/shared/config/sharedAdminCustomers";
import { sharedAdminCustomersApi } from "@/shared/api/sharedAdminCustomersApi";
import { logApiError } from "@/shared/api/safeLog";
import { businessAdminHref } from "../registry";
import { isSharedAdminModuleDisabledError } from "../sharedAdminModuleGuard";
import { businessAdminTableHeaderProps, isBusinessAdminA11yEnabled } from "@/shared/config/businessAdminA11y";
import { FilterResultAnnouncer, FilteredSearchEmptyState } from "../a11y/FilterStatus";

export default function BusinessAdminCustomers() {
  const { activeAccountId } = useContext(AccountContext);
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [moduleDisabledServer, setModuleDisabledServer] = useState(false);
  const searchInputRef = useRef(null);

  const moduleOn = isSharedAdminCustomersModuleEnabled();
  const a11yOn = isBusinessAdminA11yEnabled();
  const filtersActive = search.trim().length > 0;
  const teamsOn = isAccountTeamsEnabled();

  const reload = useCallback(async () => {
    if (!moduleOn || !teamsOn || !activeAccountId) return;
    setLoading(true);
    setModuleDisabledServer(false);
    try {
      const q = search.trim();
      const res = q
        ? await sharedAdminCustomersApi.search(activeAccountId, { q }, { limit: 50 })
        : await sharedAdminCustomersApi.list(activeAccountId, { limit: 50 });
      setItems(Array.isArray(res.data?.items) ? res.data.items : []);
    } catch (error) {
      if (isSharedAdminModuleDisabledError(error)) {
        setModuleDisabledServer(true);
        setItems([]);
        return;
      }
      logApiError(error, "Error loading customers");
      toast.error("Could not load customers");
    } finally {
      setLoading(false);
    }
  }, [activeAccountId, moduleOn, search, teamsOn]);

  useEffect(() => {
    reload();
  }, [reload]);

  if (!moduleOn) {
    return null;
  }

  if (!teamsOn) {
    return (
      <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-neutral-700">
        <p className="text-sm text-slate-600 dark:text-neutral-400">
          Account teams must be enabled to manage customers.
        </p>
      </section>
    );
  }

  if (!activeAccountId) {
    return (
      <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-neutral-700">
        <p className="text-sm text-slate-600 dark:text-neutral-400">Select a workspace to view customers.</p>
      </section>
    );
  }

  if (moduleDisabledServer) {
    return (
      <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-neutral-700">
        <p className="text-sm text-slate-600 dark:text-neutral-400" role="status">
          Customers are disabled on the server for this environment.
        </p>
      </section>
    );
  }

  const newHref = `${businessAdminHref("customers")}/new`;

  const resetFilters = () => {
    setSearch("");
    queueMicrotask(() => searchInputRef.current?.focus());
  };

  const thProps = businessAdminTableHeaderProps();

  return (
    <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-neutral-700">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-semibold text-slate-800 dark:text-neutral-100">Customers</h2>
          <p className="text-sm text-slate-600 dark:text-neutral-400 mt-1">
            Contact records for this workspace
          </p>
        </div>
        <Link
          to={newHref}
          className="inline-flex justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          New customer
        </Link>
      </div>
      <form
        className="mb-4"
        onSubmit={(e) => {
          e.preventDefault();
          reload();
        }}
      >
        <label className="block text-xs font-medium text-slate-600 dark:text-neutral-400 mb-1">
          Search
        </label>
        <input
          ref={searchInputRef}
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Name, email, company, or phone"
          className="w-full max-w-md rounded-lg border border-slate-300 dark:border-neutral-600 bg-white dark:bg-neutral-800 px-3 py-2 text-sm"
        />
      </form>
      {a11yOn ? <FilterResultAnnouncer count={loading ? 0 : items.length} pluralLabel="customers" singularLabel="customer" /> : null}
      {loading ? (
        <p className="text-sm text-slate-500">Loading…</p>
      ) : items.length === 0 ? (
        a11yOn && filtersActive ? (
          <FilteredSearchEmptyState onResetFilters={resetFilters} />
        ) : (
          <p className="text-sm text-slate-600 dark:text-neutral-400">No customers yet.</p>
        )
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 dark:border-neutral-700 text-slate-600 dark:text-neutral-400">
                <th className="py-2 pr-4 font-medium" {...thProps}>
                  Name
                </th>
                <th className="py-2 pr-4 font-medium" {...thProps}>
                  Email
                </th>
                <th className="py-2 pr-4 font-medium" {...thProps}>
                  Company
                </th>
                <th className="py-2 pr-4 font-medium" {...thProps}>
                  Status
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((c) => (
                <tr key={c.id} className="border-b border-slate-100 dark:border-neutral-800">
                  <td className="py-2 pr-4">
                    <Link
                      to={`${businessAdminHref("customers")}/${c.id}`}
                      className="text-blue-600 hover:underline"
                    >
                      {[c.firstName, c.lastName].filter(Boolean).join(" ") || "—"}
                    </Link>
                  </td>
                  <td className="py-2 pr-4">{c.email || "—"}</td>
                  <td className="py-2 pr-4">{c.company || "—"}</td>
                  <td className="py-2 pr-4 capitalize">{c.status || "active"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}