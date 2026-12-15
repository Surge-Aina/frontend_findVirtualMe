import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import ConfirmActionModal from "@/features/developer/ConfirmActionModal";
import { sharedAdminOrdersApi } from "@/shared/api/sharedAdminOrdersApi";
import { logApiError } from "@/shared/api/safeLog";
import { paymentErrorMessage } from "./orderPaymentsMessages";
import { canRecordOrderPayments, canVoidOrderPayments } from "./orderDetailStatus";

const METHOD_OPTIONS = [
  { value: "cash", label: "Cash" },
  { value: "card_present", label: "Card (in person)" },
  { value: "bank_transfer", label: "Bank transfer" },
  { value: "other", label: "Other" },
];

function formatMoney(cents, currency = "USD") {
  return new Intl.NumberFormat(undefined, { style: "currency", currency }).format(
    (cents || 0) / 100
  );
}

function newIdempotencyKey() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `payment-${Date.now()}`;
}

export default function OrderPaymentsSection({ orgId, order, activeAccount, user, onOrderChange }) {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState("");
  const [method, setMethod] = useState("cash");
  const [note, setNote] = useState("");
  const [pendingKey, setPendingKey] = useState("");
  const [voidTarget, setVoidTarget] = useState(null);
  const [saving, setSaving] = useState(false);

  const mayRecord = canRecordOrderPayments(activeAccount, user);
  const mayVoid = canVoidOrderPayments(activeAccount);

  const paidTotal = order?.paidTotal ?? 0;
  const totalCents = order?.totalCents ?? 0;
  const balanceDue = Math.max(0, totalCents - paidTotal);
  const paymentStatus = order?.paymentStatus || "notPaid";

  const showRecordForm =
    mayRecord &&
    order?.status !== "cancelled" &&
    paymentStatus !== "refunded" &&
    paymentStatus !== "cancelled" &&
    balanceDue > 0;

  const loadPayments = useCallback(async () => {
    if (!orgId || !order?.id) return;
    setLoading(true);
    try {
      const res = await sharedAdminOrdersApi.listPayments(orgId, order.id);
      setPayments(res.data?.items || []);
    } catch (error) {
      logApiError(error, "Error loading order payments");
      toast.error("Could not load payments");
    } finally {
      setLoading(false);
    }
  }, [orgId, order?.id]);

  useEffect(() => {
    loadPayments();
  }, [loadPayments]);

  const refreshOrder = async () => {
    const res = await sharedAdminOrdersApi.get(orgId, order.id);
    onOrderChange?.(res.data);
  };

  const onRecord = async (e) => {
    e.preventDefault();
    if (!orgId || !order?.id) return;
    const major = Number.parseFloat(amount);
    if (!Number.isFinite(major) || major <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    const minor = Math.round(major * 100);
    if (minor > balanceDue) {
      toast.error("Amount is more than the balance due");
      return;
    }
    const key = pendingKey || newIdempotencyKey();
    if (!pendingKey) setPendingKey(key);
    setSaving(true);
    let responded = false;
    try {
      await sharedAdminOrdersApi.createPayment(orgId, order.id, {
        amount: minor,
        method,
        ...(note.trim() ? { note: note.trim() } : {}),
        idempotencyKey: key,
      });
      responded = true;
      setPendingKey("");
      setAmount("");
      setNote("");
      toast.success("Payment recorded");
      await Promise.all([loadPayments(), refreshOrder()]);
    } catch (error) {
      logApiError(error, "Error recording payment");
      const code = error.response?.data?.code;
      if (error.response) responded = true;
      else await loadPayments();
      toast.error(paymentErrorMessage(code));
    } finally {
      if (responded) setPendingKey("");
      setSaving(false);
    }
  };

  const onConfirmVoid = async () => {
    if (!voidTarget) return;
    setSaving(true);
    try {
      await sharedAdminOrdersApi.voidPayment(orgId, order.id, voidTarget.id);
      toast.success("Payment voided");
      await Promise.all([loadPayments(), refreshOrder()]);
    } catch (error) {
      logApiError(error, "Error voiding payment");
      const code = error.response?.data?.code;
      toast.error(paymentErrorMessage(code));
      throw error;
    } finally {
      setSaving(false);
    }
  };

  const methodLabel = useMemo(
    () => Object.fromEntries(METHOD_OPTIONS.map((o) => [o.value, o.label])),
    []
  );

  return (
    <section className="mt-8 border-t border-slate-200 dark:border-neutral-700 pt-6">
      <h3 className="text-sm font-semibold text-slate-700 dark:text-neutral-300 mb-2">Payments</h3>
      <p className="text-sm text-slate-600 dark:text-neutral-400 mb-4">
        Paid {formatMoney(paidTotal, order.currency)} of {formatMoney(totalCents, order.currency)}
        {balanceDue > 0 ? ` · Balance due ${formatMoney(balanceDue, order.currency)}` : " · Nothing is due"}
      </p>
      {loading ? (
        <p className="text-sm text-slate-500">Loading payments…</p>
      ) : (
        <ul className="text-sm space-y-2 mb-6" data-testid="order-payments-ledger">
          {payments.map((payment) => (
            <li
              key={payment.id}
              className={`flex flex-wrap justify-between gap-2 rounded-lg border px-3 py-2 ${
                payment.voidedAt
                  ? "border-slate-200 text-slate-400 line-through"
                  : "border-slate-200 dark:border-neutral-600"
              }`}
            >
              <span>
                {formatMoney(payment.amount, order.currency)} ·{" "}
                {methodLabel[payment.method] || payment.method}
                {payment.note ? (
                  <span className="ml-2 text-xs text-slate-500">(Masked)</span>
                ) : null}
                {payment.voidedAt ? (
                  <span className="ml-2 text-xs uppercase tracking-wide">Voided</span>
                ) : null}
              </span>
              {mayVoid && !payment.voidedAt ? (
                <button
                  type="button"
                  className="text-xs text-red-600 hover:underline"
                  onClick={() => setVoidTarget(payment)}
                >
                  Void
                </button>
              ) : null}
            </li>
          ))}
          {!payments.length ? <li className="text-slate-500">No payments recorded yet.</li> : null}
        </ul>
      )}
      {showRecordForm ? (
        <form onSubmit={onRecord} className="space-y-3 max-w-md">
          <p className="text-xs text-slate-500">
            This records a manual payment only; it does not charge a card.
          </p>
          <label className="block text-sm">
            <span className="font-medium">Amount</span>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-300 dark:border-neutral-600 px-3 py-2 text-sm"
            />
          </label>
          <label className="block text-sm">
            <span className="font-medium">Method</span>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-300 dark:border-neutral-600 px-3 py-2 text-sm"
            >
              {METHOD_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="font-medium">Note (optional)</span>
            <input
              type="text"
              maxLength={500}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="mt-1 block w-full rounded-lg border border-slate-300 dark:border-neutral-600 px-3 py-2 text-sm"
            />
          </label>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {saving ? "Saving…" : "Record payment"}
          </button>
        </form>
      ) : null}
      {voidTarget ? (
        <ConfirmActionModal
          title="Void payment?"
          body="This marks the payment entry as voided. It cannot be deleted."
          confirmLabel="Void payment"
          onClose={() => setVoidTarget(null)}
          onConfirm={onConfirmVoid}
        />
      ) : null}
    </section>
  );
}