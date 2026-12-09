import { useContext, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { AccountContext } from "@/shared/context/AccountContext";
import { isAccountTeamsEnabled } from "@/shared/config/accountTeams";
import { isSharedAdminOrdersModuleEnabled } from "@/shared/config/sharedAdminOrders";
import { sharedAdminOrdersApi } from "@/shared/api/sharedAdminOrdersApi";
import { logApiError } from "@/shared/api/safeLog";
import { businessAdminHref } from "../registry";

const PATCH_STATUSES = ["pending", "confirmed", "processing", "cancelled"];
const OPEN_STATUSES = new Set(["pending", "confirmed", "processing"]);

function formatMoney(cents, currency = "USD") {
  return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(
    (cents || 0) / 100
  );
}

export default function BusinessAdminOrderDetail() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { activeAccountId } = useContext(AccountContext);
  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const moduleOn = isSharedAdminOrdersModuleEnabled();
  const teamsOn = isAccountTeamsEnabled();
  const listHref = businessAdminHref("orders");

  useEffect(() => {
    if (!moduleOn || !teamsOn || !activeAccountId || !orderId) return;
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await sharedAdminOrdersApi.get(activeAccountId, orderId);
        if (!cancelled) {
          setOrder(res.data);
          setStatus(res.data.status);
        }
      } catch (error) {
        logApiError(error, "Error loading order");
        toast.error("Could not load order");
        navigate(listHref, { replace: true });
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeAccountId, listHref, moduleOn, navigate, orderId, teamsOn]);

  if (!moduleOn) return null;

  const onSaveStatus = async (e) => {
    e.preventDefault();
    if (!activeAccountId || !orderId) return;
    setSaving(true);
    try {
      const res = await sharedAdminOrdersApi.updateStatus(activeAccountId, orderId, { status });
      setOrder(res.data);
      toast.success("Status updated");
    } catch (error) {
      logApiError(error, "Error updating order");
      toast.error("Could not update status");
    } finally {
      setSaving(false);
    }
  };

  const onComplete = async () => {
    if (!activeAccountId || !orderId) return;
    setSaving(true);
    try {
      const res = await sharedAdminOrdersApi.complete(activeAccountId, orderId);
      setOrder(res.data);
      setStatus(res.data.status);
      toast.success("Order marked complete");
    } catch (error) {
      logApiError(error, "Error completing order");
      toast.error("Could not complete order");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-neutral-700">
        <p className="text-sm text-slate-500">Loading…</p>
      </section>
    );
  }

  if (!order) return null;

  return (
    <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-neutral-700 max-w-2xl">
      <div className="flex items-center justify-between gap-4 mb-6">
        <h2 className="text-xl font-semibold text-slate-800 dark:text-neutral-100">
          Order {order.orderNumber}
        </h2>
        <Link to={listHref} className="text-sm text-blue-600 hover:underline">
          Back to list
        </Link>
      </div>
      <form onSubmit={onSaveStatus} className="mb-6 flex flex-wrap items-end gap-3">
        <label className="text-sm block">
          <span className="font-medium text-slate-700 dark:text-neutral-300">Status</span>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="mt-1 block rounded-lg border border-slate-300 dark:border-neutral-600 px-3 py-2 text-sm bg-white dark:bg-neutral-800"
          >
            {(order.status === "completed" ? ["completed", ...PATCH_STATUSES] : PATCH_STATUSES).map(
              (s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              )
            )}
          </select>
        </label>
        <button
          type="submit"
          disabled={saving || status === order.status || order.status === "completed"}
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
        >
          {saving ? "Saving…" : "Update status"}
        </button>
        {OPEN_STATUSES.has(order.status) && (
          <button
            type="button"
            onClick={onComplete}
            disabled={saving}
            className="rounded-lg border border-green-600 text-green-700 px-4 py-2 text-sm font-medium hover:bg-green-50 dark:hover:bg-green-950/20 disabled:opacity-60"
          >
            Mark complete
          </button>
        )}
      </form>
      {(order.customerFirstName || order.customerEmail) && (
        <div className="mb-6 text-sm text-slate-600 dark:text-neutral-400">
          <p>
            Customer:{" "}
            {[order.customerFirstName, order.customerLastName].filter(Boolean).join(" ") || "—"}
          </p>
          {order.customerEmail ? <p>{order.customerEmail}</p> : null}
        </div>
      )}
      <h3 className="text-sm font-semibold text-slate-700 dark:text-neutral-300 mb-2">Line items</h3>
      <ul className="text-sm space-y-2 mb-6">
        {(order.lineItems || []).map((line, idx) => (
          <li key={`${line.name}-${idx}`} className="flex justify-between gap-4">
            <span>
              {line.name} × {line.quantity}
            </span>
            <span>{formatMoney(line.lineTotalCents, order.currency)}</span>
          </li>
        ))}
      </ul>
      <dl className="text-sm space-y-1 border-t border-slate-200 dark:border-neutral-700 pt-4">
        <div className="flex justify-between">
          <dt className="text-slate-600 dark:text-neutral-400">Subtotal</dt>
          <dd>{formatMoney(order.subtotalCents, order.currency)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-slate-600 dark:text-neutral-400">Tax</dt>
          <dd>{formatMoney(order.taxCents, order.currency)}</dd>
        </div>
        <div className="flex justify-between font-semibold">
          <dt>Total</dt>
          <dd>{formatMoney(order.totalCents, order.currency)}</dd>
        </div>
      </dl>
    </section>
  );
}