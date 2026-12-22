import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { sharedAdminOrdersApi } from "@/shared/api/sharedAdminOrdersApi";
import { sharedAdminCustomersApi } from "@/shared/api/sharedAdminCustomersApi";
import { logApiError } from "@/shared/api/safeLog";
import { businessAdminHref } from "../registry";
import { dollarsToMinor, orderErrorMessage } from "./ordersMessages";

function newIdempotencyKey() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `order-create-${Date.now()}`;
}

function emptyLine() {
  return { title: "", quantity: "1", unitPrice: "" };
}

export default function CreateOrderForm({ orgId, onCreated, onClose }) {
  const navigate = useNavigate();
  const idemRef = useRef(newIdempotencyKey());
  const [status, setStatus] = useState("draft");
  const [currency, setCurrency] = useState("USD");
  const [customerId, setCustomerId] = useState("");
  const [customers, setCustomers] = useState([]);
  const [lines, setLines] = useState([emptyLine()]);
  const [discountTotal, setDiscountTotal] = useState("");
  const [taxTotal, setTaxTotal] = useState("");
  const [shippingTotal, setShippingTotal] = useState("");
  const [saving, setSaving] = useState(false);

  const loadCustomers = useCallback(async () => {
    try {
      const res = await sharedAdminCustomersApi.list(orgId, { limit: 50 });
      setCustomers(Array.isArray(res.data?.items) ? res.data.items : []);
    } catch (error) {
      logApiError(error, "Error loading customers for order form");
    }
  }, [orgId]);

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const buildPayload = () => {
    const items = lines.map((row) => {
      const unitPrice = dollarsToMinor(row.unitPrice);
      if (unitPrice === null) throw new Error("invalid_unit_price");
      return {
        title: row.title.trim(),
        quantity: Number.parseInt(row.quantity, 10),
        unitPrice,
      };
    });
    const discount = discountTotal.trim() ? dollarsToMinor(discountTotal) : 0;
    const tax = taxTotal.trim() ? dollarsToMinor(taxTotal) : 0;
    const shipping = shippingTotal.trim() ? dollarsToMinor(shippingTotal) : 0;
    if ([discount, tax, shipping].some((v) => v === null)) throw new Error("invalid_money");
    const body = {
      status,
      currency: currency.trim().toUpperCase(),
      items,
      discountTotal: discount,
      taxTotal: tax,
      shippingTotal: shipping,
    };
    if (customerId) body.customerId = customerId;
    return body;
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!orgId) return;
    setSaving(true);
    try {
      const body = buildPayload();
      const res = await sharedAdminOrdersApi.create(orgId, body, {
        idempotencyKey: idemRef.current,
      });
      toast.success("Order created");
      idemRef.current = newIdempotencyKey();
      onCreated?.();
      if (res.data?.id) {
        navigate(`${businessAdminHref("orders")}/${res.data.id}`);
      }
      onClose?.();
    } catch (error) {
      logApiError(error, "Error creating order");
      if (error.message === "invalid_unit_price" || error.message === "invalid_money") {
        toast.error("Enter valid amounts for line items and adjustments");
      } else {
        toast.error(orderErrorMessage(error, "Could not create order"));
      }
    } finally {
      setSaving(false);
    }
  };

  const updateLine = (index, field, value) => {
    setLines((prev) => prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)));
  };

  const addLine = () => setLines((prev) => [...prev, emptyLine()]);

  const removeLine = (index) => {
    setLines((prev) => (prev.length <= 1 ? prev : prev.filter((_, i) => i !== index)));
  };

  return (
    <form
      onSubmit={onSubmit}
      className="mb-8 rounded-xl border border-slate-200 dark:border-neutral-700 p-4 space-y-4"
      aria-label="Create order"
      role="form"
    >
      <FormHeader onClose={onClose} />
      <div className="grid sm:grid-cols-2 gap-4">
        <label className="text-sm block">
          <span className="font-medium text-slate-700 dark:text-neutral-300">Status</span>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="mt-1 block w-full rounded-lg border border-slate-300 dark:border-neutral-600 px-3 py-2 text-sm bg-white dark:bg-neutral-800"
          >
            <option value="draft">Draft</option>
            <option value="open">Open</option>
          </select>
        </label>
        <label className="text-sm block">
          <span className="font-medium text-slate-700 dark:text-neutral-300">Currency</span>
          <input
            type="text"
            maxLength={3}
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="mt-1 block w-full rounded-lg border border-slate-300 dark:border-neutral-600 px-3 py-2 text-sm bg-white dark:bg-neutral-800 uppercase"
          />
        </label>
      </div>
      <label className="text-sm block">
        <span className="font-medium text-slate-700 dark:text-neutral-300">Customer (optional)</span>
        <select
          value={customerId}
          onChange={(e) => setCustomerId(e.target.value)}
          className="mt-1 block w-full max-w-md rounded-lg border border-slate-300 dark:border-neutral-600 px-3 py-2 text-sm bg-white dark:bg-neutral-800"
        >
          <option value="">No customer</option>
          {customers.map((c) => (
            <option key={c.id} value={c.id}>
              {[c.firstName, c.lastName].filter(Boolean).join(" ") || c.email || c.id}
            </option>
          ))}
        </select>
      </label>
      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-slate-700 dark:text-neutral-300">Line items</legend>
        {lines.map((row, index) => (
          <div key={`line-${index}`} className="flex flex-wrap gap-2 items-end">
            <label className="text-xs flex-1 min-w-[8rem]">
              Title
              <input
                required
                value={row.title}
                onChange={(e) => updateLine(index, "title", e.target.value)}
                className="mt-0.5 block w-full rounded border border-slate-300 dark:border-neutral-600 px-2 py-1.5 text-sm"
              />
            </label>
            <label className="text-xs w-20">
              Qty
              <input
                required
                type="number"
                min={1}
                value={row.quantity}
                onChange={(e) => updateLine(index, "quantity", e.target.value)}
                className="mt-0.5 block w-full rounded border border-slate-300 dark:border-neutral-600 px-2 py-1.5 text-sm"
              />
            </label>
            <label className="text-xs w-28">
              Unit price
              <input
                required
                inputMode="decimal"
                value={row.unitPrice}
                onChange={(e) => updateLine(index, "unitPrice", e.target.value)}
                placeholder="0.00"
                className="mt-0.5 block w-full rounded border border-slate-300 dark:border-neutral-600 px-2 py-1.5 text-sm"
              />
            </label>
            <button
              type="button"
              className="text-xs text-red-600 px-2 py-1.5"
              onClick={() => removeLine(index)}
              disabled={lines.length <= 1}
            >
              Remove
            </button>
          </div>
        ))}
        <button type="button" className="text-sm text-blue-600" onClick={addLine}>
          Add line item
        </button>
      </fieldset>
      <div className="grid sm:grid-cols-3 gap-4">
        <label className="text-sm block">
          <span className="font-medium">Discount</span>
          <input
            inputMode="decimal"
            value={discountTotal}
            onChange={(e) => setDiscountTotal(e.target.value)}
            placeholder="0.00"
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="text-sm block">
          <span className="font-medium">Tax</span>
          <input
            inputMode="decimal"
            value={taxTotal}
            onChange={(e) => setTaxTotal(e.target.value)}
            placeholder="0.00"
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="text-sm block">
          <span className="font-medium">Shipping</span>
          <input
            inputMode="decimal"
            value={shippingTotal}
            onChange={(e) => setShippingTotal(e.target.value)}
            placeholder="0.00"
            className="mt-1 block w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
      </div>
      <FormFooter saving={saving} onClose={onClose} />
    </form>
  );
}

function FormHeader({ onClose }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <h3 className="text-lg font-semibold text-slate-800 dark:text-neutral-100">New order</h3>
      {onClose ? (
        <button type="button" className="text-sm text-slate-500" onClick={onClose}>
          Close
        </button>
      ) : null}
    </div>
  );
}

function FormFooter({ saving, onClose }) {
  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="submit"
        data-testid="create-order-submit"
        disabled={saving}
        className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
      >
        {saving ? "Creating…" : "Create order"}
      </button>
      {onClose ? (
        <button
          type="button"
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm"
          onClick={onClose}
          disabled={saving}
        >
          Cancel
        </button>
      ) : null}
    </div>
  );
}