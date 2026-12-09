import { useCallback, useContext, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { AccountContext } from "@/shared/context/AccountContext";
import { isAccountTeamsEnabled } from "@/shared/config/accountTeams";
import { isSharedAdminOrdersModuleEnabled } from "@/shared/config/sharedAdminOrders";
import { sharedAdminOrdersApi } from "@/shared/api/sharedAdminOrdersApi";
import { logApiError } from "@/shared/api/safeLog";
import { businessAdminHref } from "../registry";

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

  const moduleOn = isSharedAdminOrdersModuleEnabled();
  const teamsOn = isAccountTeamsEnabled();

  const reload = useCallback(async () => {
    if (!moduleOn || !teamsOn || !activeAccountId) return;
    setLoading(true);
    try {
      const q = search.trim();
      const res = q
        ? await sharedAdminOrdersApi.search(activeAccountId, { q }, { limit: 50 })
        : await sharedAdminOrdersApi.list(activeAccountId, { limit: 50 });
      setItems(Array.isArray(res.data?.items) ? res.data.items : []);
    } catch (error) {
      logApiError(error, "Error loading orders");
      toast.error("Could not load orders");
    } finally {
      setLoading(false);
    }
  }, [activeAccountId, moduleOn, search, teamsOn]);

  useEffect(() => {
    reload();
  }, [reload]);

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

  return (
    <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-neutral-700">
      <h2 className="text-xl font-semibold text-slate-800 dark:text-neutral-100 mb-4">Orders</h2>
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
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-md rounded-lg border border-slate-300 dark:border-neutral-600 bg-white dark:bg-neutral-800 px-3 py-2 text-sm"
        />
      </form>
      {loading ? (
        <p className="text-sm text-slate-500">Loading…</p>
      ) : items.length === 0 ? (
        <p className="text-sm text-slate-600 dark:text-neutral-400">No orders yet.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 dark:border-neutral-700 text-slate-600 dark:text-neutral-400">
                <th className="py-2 pr-4 font-medium">Order</th>
                <th className="py-2 pr-4 font-medium">Status</th>
                <th className="py-2 pr-4 font-medium">Total</th>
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