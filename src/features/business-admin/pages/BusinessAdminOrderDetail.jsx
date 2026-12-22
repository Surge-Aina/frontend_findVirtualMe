import { useContext, useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import ConfirmActionModal from "@/features/developer/ConfirmActionModal";
import { AccountContext } from "@/shared/context/AccountContext";
import { AuthContext } from "@/shared/context/AuthContext";
import { isAccountTeamsEnabled } from "@/shared/config/accountTeams";
import { isSharedAdminOrdersModuleEnabled } from "@/shared/config/sharedAdminOrders";
import { sharedAdminOrdersApi } from "@/shared/api/sharedAdminOrdersApi";
import { sharedAdminUsersRolesApi } from "@/shared/api/sharedAdminUsersRolesApi";
import { logApiError } from "@/shared/api/safeLog";
import { businessAdminHref } from "../registry";
import OrderNotesSection from "../orders/OrderNotesSection";
import {
  canCancelOrdersWithPermission,
  isOrderCancellable,
} from "../orders/orderPermissions";
import { orderErrorMessage } from "../orders/ordersMessages";
import { TERMINAL_STATUSES, patchStatusOptions } from "./orderDetailStatus";
import OrderPaymentsSection from "./OrderPaymentsSection";

const OPEN_STATUS = "open";

function formatMoney(cents, currency = "USD") {
  return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(
    (cents || 0) / 100
  );
}

function newIdempotencyKey() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `order-${Date.now()}`;
}

export default function BusinessAdminOrderDetail() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { activeAccountId, activeAccount } = useContext(AccountContext);
  const { user } = useContext(AuthContext);
  const [order, setOrder] = useState(null);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [completeIdempotencyKey, setCompleteIdempotencyKey] = useState("");
  const [permissions, setPermissions] = useState([]);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [cancelIdempotencyKey, setCancelIdempotencyKey] = useState("");

  const moduleOn = isSharedAdminOrdersModuleEnabled();
  const teamsOn = isAccountTeamsEnabled();
  const listHref = businessAdminHref("orders");
  const mayCancel = canCancelOrdersWithPermission(permissions) && order && isOrderCancellable(order.status);

  const statusOptions = useMemo(
    () => (order ? patchStatusOptions(order.status) : []),
    [order]
  );

  useEffect(() => {
    if (!moduleOn || !teamsOn || !activeAccountId) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await sharedAdminUsersRolesApi.getMyPermissions(activeAccountId);
        if (!cancelled) {
          setPermissions(Array.isArray(res.data?.permissions) ? res.data.permissions : []);
        }
      } catch (_err) {
        if (!cancelled) setPermissions([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeAccountId, moduleOn, teamsOn]);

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
        toast.error(orderErrorMessage(error, "Could not load order"));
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
      setStatus(res.data.status);
      toast.success("Status updated");
    } catch (error) {
      logApiError(error, "Error updating order");
      toast.error(orderErrorMessage(error, "Could not update status"));
    } finally {
      setSaving(false);
    }
  };

  const onComplete = async () => {
    if (!activeAccountId || !orderId) return;
    setSaving(true);
    try {
      const idempotencyKey =
        completeIdempotencyKey ||
        (typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `complete-${Date.now()}`);
      if (!completeIdempotencyKey) setCompleteIdempotencyKey(idempotencyKey);
      const res = await sharedAdminOrdersApi.complete(activeAccountId, orderId, {
        idempotencyKey,
      });
      setOrder(res.data);
      setStatus(res.data.status);
      toast.success("Order marked complete");
    } catch (error) {
      logApiError(error, "Error completing order");
      toast.error(orderErrorMessage(error, "Could not complete order"));
    } finally {
      setSaving(false);
    }
  };

  const onConfirmCancel = async () => {
    if (!activeAccountId || !orderId) return;
    const idempotencyKey = cancelIdempotencyKey || newIdempotencyKey();
    if (!cancelIdempotencyKey) setCancelIdempotencyKey(idempotencyKey);
    const res = await sharedAdminOrdersApi.cancel(
      activeAccountId,
      orderId,
      {},
      { idempotencyKey }
    );
    setOrder(res.data);
    setStatus(res.data.status);
    setCancelIdempotencyKey("");
    toast.success("Order cancelled");
  };

  if (loading) {
    return (
      <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-6 border border-slate-200 dark:border-neutral-700">
        <p className="text-sm text-slate-500">Loading…</p>
      </section>
    );
  }

  if (!order) return null;

  const statusEditorVisible =
    !TERMINAL_STATUSES.has(order.status) && statusOptions.length > 0;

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
      {statusEditorVisible ? (
        <form onSubmit={onSaveStatus} className="mb-6 flex flex-wrap items-end gap-3">
          <label className="text-sm block">
            <span className="font-medium text-slate-700 dark:text-neutral-300">Status</span>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="mt-1 block rounded-lg border border-slate-300 dark:border-neutral-600 px-3 py-2 text-sm bg-white dark:bg-neutral-800"
            >
              {statusOptions.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            disabled={saving || status === order.status}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? "Saving…" : "Update status"}
          </button>
          {order.status === OPEN_STATUS && (
            <button
              type="button"
              onClick={onComplete}
              disabled={saving}
              className="rounded-lg border border-green-600 text-green-700 px-4 py-2 text-sm font-medium hover:bg-green-50 dark:hover:bg-green-950/20 disabled:opacity-60"
            >
              Mark complete
            </button>
          )}
          {mayCancel ? (
            <button
              type="button"
              onClick={() => setCancelOpen(true)}
              disabled={saving}
              className="rounded-lg border border-red-600 text-red-700 px-4 py-2 text-sm font-medium hover:bg-red-50 dark:hover:bg-red-950/20 disabled:opacity-60"
            >
              Cancel order
            </button>
          ) : null}
        </form>
      ) : (
        <p className="mb-6 text-sm text-slate-600 dark:text-neutral-400 capitalize">
          Status: <span className="font-medium text-slate-800 dark:text-neutral-200">{order.status}</span>
        </p>
      )}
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
        {(order.discountCents ?? 0) > 0 ? (
          <div className="flex justify-between">
            <dt className="text-slate-600 dark:text-neutral-400">Discount</dt>
            <dd>-{formatMoney(order.discountCents, order.currency)}</dd>
          </div>
        ) : null}
        <div className="flex justify-between">
          <dt className="text-slate-600 dark:text-neutral-400">Tax</dt>
          <dd>{formatMoney(order.taxCents, order.currency)}</dd>
        </div>
        {(order.shippingCents ?? 0) > 0 ? (
          <div className="flex justify-between">
            <dt className="text-slate-600 dark:text-neutral-400">Shipping</dt>
            <dd>{formatMoney(order.shippingCents, order.currency)}</dd>
          </div>
        ) : null}
        <div className="flex justify-between font-semibold">
          <dt>Total</dt>
          <dd>{formatMoney(order.totalCents, order.currency)}</dd>
        </div>
      </dl>
      <OrderNotesSection
        orgId={activeAccountId}
        orderId={order.id}
        permissions={permissions}
        currentUserId={user?.id || user?._id}
        initialNotes={order.notes || []}
      />
      <OrderPaymentsSection
        orgId={activeAccountId}
        order={order}
        activeAccount={activeAccount}
        user={user}
        onOrderChange={(next) => {
          setOrder(next);
        }}
      />
      {cancelOpen ? (
        <ConfirmActionModal
          title="Cancel this order?"
          body="This cannot be undone. Received payments must be refunded before cancelling."
          confirmLabel="Cancel order"
          onClose={() => setCancelOpen(false)}
          onConfirm={async () => {
            try {
              await onConfirmCancel();
            } catch (error) {
              throw new Error(orderErrorMessage(error, "Could not cancel order"));
            }
          }}
        />
      ) : null}
    </section>
  );
}