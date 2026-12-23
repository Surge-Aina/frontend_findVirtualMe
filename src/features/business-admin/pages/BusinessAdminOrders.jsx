import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { AccountContext } from "@/shared/context/AccountContext";
import { isAccountTeamsEnabled } from "@/shared/config/accountTeams";
import { isSharedAdminOrdersModuleEnabled } from "@/shared/config/sharedAdminOrders";
import { sharedAdminOrdersApi } from "@/shared/api/sharedAdminOrdersApi";
import { sharedAdminUsersRolesApi } from "@/shared/api/sharedAdminUsersRolesApi";
import { logApiError } from "@/shared/api/safeLog";
import { businessAdminHref } from "../registry";
import CreateOrderForm from "../orders/CreateOrderForm";
import { canCreateOrders } from "../orders/orderPermissions";
import { orderErrorMessage } from "../orders/ordersMessages";
import { isSharedAdminModuleDisabledError } from "../sharedAdminModuleGuard";
import { businessAdminTableHeaderProps, isBusinessAdminA11yEnabled } from "@/shared/config/businessAdminA11y";
import { FilterResultAnnouncer, FilteredSearchEmptyState } from "../a11y/FilterStatus";

function formatMoney(cents, currency = "USD") {
  return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(
    (cents || 0) / 100
  );
}

export default function BusinessAdminOrders() {
  const { activeAccountId } = useContext(AccountContext);
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [permissions, setPermissions] = useState([]);
  const [moduleDisabled, setModuleDisabled] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const searchInputRef = useRef(null);

  const moduleOn = isSharedAdminOrdersModuleEnabled();
  const a11yOn = isBusinessAdminA11yEnabled();
  const filtersActive = search.trim().length > 0;
  const teamsOn = isAccountTeamsEnabled();
  const mayCreate = canCreateOrders(permissions);

  const reload = useCallback(async () => {
    if (!moduleOn || !teamsOn || !activeAccountId) return;
    setLoading(true);
    setModuleDisabled(false);
    try {
      const q = search.trim();
      const res = q
        ? await sharedAdminOrdersApi.search(activeAccountId, { q }, { limit: 50 })
        : await sharedAdminOrdersApi.list(activeAccountId, { limit: 50 });
      setItems(Array.isArray(res.data?.items) ? res.data.items : []);
    } catch (error) {
      logApiError(error, "Error loading orders");
      if (isSharedAdminModuleDisabledError(error)) {
        setModuleDisabled(true);
      } else {
        toast.error(orderErrorMessage(error, "Could not load orders"));
      }
    } finally {
      setLoading(false);
    }
  }, [activeAccountId, moduleOn, search, teamsOn]);

  useEffect(() => {
    reload();
  }, [reload]);

  useEffect(() => {
    if (!moduleOn || !teamsOn || !activeAccountId) {
      setPermissions([]);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const res = await sharedAdminUsersRolesApi.getMyPermissions(activeAccountId);
        if (!cancelled) {
          setPermissions(Array.isArray(res.data?.permissions) ? res.data.permissions : []);
        }
      } catch (error) {
        if (!cancelled && isSharedAdminModuleDisabledError(error)) {
          setModuleDisabled(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeAccountId, moduleOn, teamsOn]);

  if (!moduleOn) return null;

  if (!teamsOn || !activeAccountId) {
    return (
      <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-neutral-700">
        <p className="text-sm text-slate-600 dark:text-neutral-400">
          Select a workspace with account teams enabled to view orders.
        </p>
      </section>
    );
  }

  if (moduleDisabled) {
    return (
      <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-neutral-700">
        <p className="text-sm text-slate-600 dark:text-neutral-400" role="status">
          Orders are disabled on the server for this environment.
        </p>
      </section>
    );
  }

  const resetFilters = () => {
    setSearch("");
    queueMicrotask(() => searchInputRef.current?.focus());
  };

  const thProps = businessAdminTableHeaderProps();

  return (
    <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-neutral-700">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h2 className="text-xl font-semibold text-slate-800 dark:text-neutral-100">Orders</h2>
        {mayCreate ? (
          <button
            type="button"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            onClick={() => setShowCreate((v) => !v)}
          >
            {showCreate ? "Hide form" : "Create order"}
          </button>
        ) : null}
      </div>
      {showCreate && mayCreate ? (
        <CreateOrderForm
          orgId={activeAccountId}
          onCreated={() => {
            reload();
            setShowCreate(false);
          }}
          onClose={() => setShowCreate(false)}
        />
      ) : null}
      <form
        className="mb-4"
        onSubmit={(e) => {
          e.preventDefault();
          reload();
        }}
      >
        <label className="block text-xs font-medium text-slate-600 dark:text-neutral-400 mb-1">
          Search by customer name or email
        </label>
        <input
          ref={searchInputRef}
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-md rounded-lg border border-slate-300 dark:border-neutral-600 bg-white dark:bg-neutral-800 px-3 py-2 text-sm"
        />
      </form>
      {a11yOn ? <FilterResultAnnouncer count={loading ? 0 : items.length} pluralLabel="orders" singularLabel="order" /> : null}
      {loading ? (
        <p className="text-sm text-slate-500">Loading…</p>
      ) : items.length === 0 ? (
        a11yOn && filtersActive ? (
          <FilteredSearchEmptyState onResetFilters={resetFilters} />
        ) : (
          <p className="text-sm text-slate-600 dark:text-neutral-400">No orders yet.</p>
        )
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 dark:border-neutral-700 text-slate-600 dark:text-neutral-400">
                <th className="py-2 pr-4 font-medium" {...thProps}>
                  Order
                </th>
                <th className="py-2 pr-4 font-medium" {...thProps}>
                  Status
                </th>
                <th className="py-2 pr-4 font-medium" {...thProps}>
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((o) => (
                <tr key={o.id} className="border-b border-slate-100 dark:border-neutral-800">
                  <td className="py-2 pr-4">
                    <Link
                      to={`${businessAdminHref("orders")}/${o.id}`}
                      className="text-blue-600 hover:underline"
                    >
                      {o.orderNumber}
                    </Link>
                  </td>
                  <td className="py-2 pr-4 capitalize">{o.status}</td>
                  <td className="py-2 pr-4">{formatMoney(o.totalCents, o.currency)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}