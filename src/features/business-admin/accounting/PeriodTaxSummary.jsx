import { useCallback, useEffect, useState } from "react";
import { sharedAdminAccountingApi } from "@/shared/api/sharedAdminAccountingApi";

function defaultToDate() {
  return new Date().toISOString().slice(0, 10);
}

function defaultFromDate() {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - 6);
  return d.toISOString().slice(0, 10);
}

function isV2UnavailableError(err) {
  const status = err?.response?.status;
  return status === 404 || status === 503;
}

function previousPeriodDeltaForCurrency(summary, currency) {
  const rows = summary?.previousPeriod?.currencies;
  if (!Array.isArray(rows)) return null;
  const match = rows.find((row) => row.currency === currency);
  return match?.delta ?? null;
}

export default function PeriodTaxSummary({ orgId, canExport }) {
  const [from, setFrom] = useState(defaultFromDate);
  const [to, setTo] = useState(defaultToDate);
  const [comparePrevious, setComparePrevious] = useState(false);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [exportBusy, setExportBusy] = useState(false);
  const [exportTruncated, setExportTruncated] = useState(false);
  const [loadError, setLoadError] = useState("");

  const fetchSummary = useCallback(async () => {
    if (!orgId || !from || !to) return;
    setLoading(true);
    setLoadError("");
    setExportTruncated(false);
    try {
      const params = { from, to };
      if (comparePrevious) params.compare = "previous_period";
      const res = await sharedAdminAccountingApi.getPeriodSummary(orgId, params);
      setSummary(res.data);
      setHidden(false);
    } catch (err) {
      if (isV2UnavailableError(err)) {
        setHidden(true);
        return;
      }
      setSummary(null);
      setLoadError("Could not load period summary. Try again or adjust the date range.");
    } finally {
      setLoading(false);
    }
  }, [orgId, from, to, comparePrevious]);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  const exportCsv = async () => {
    if (!orgId || !canExport || !from || !to) return;
    setExportBusy(true);
    setExportTruncated(false);
    try {
      const { blob, truncated, filename } = await sharedAdminAccountingApi.exportAccountingCsvV2(
        orgId,
        { from, to }
      );
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setExportTruncated(truncated);
    } catch (err) {
      if (isV2UnavailableError(err)) {
        setHidden(true);
        return;
      }
      setLoadError("Could not export CSV for this period.");
    } finally {
      setExportBusy(false);
    }
  };

  if (hidden) return null;

  return (
    <section className="space-y-3 rounded-lg border p-4" aria-labelledby="period-tax-summary-heading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="period-tax-summary-heading" className="font-medium">
          Period &amp; tax summary
        </h2>
        {canExport ? (
          <button
            type="button"
            className="rounded border px-3 py-1 text-sm"
            disabled={exportBusy || loading}
            onClick={exportCsv}
          >
            {exportBusy ? "Exporting…" : "Export period CSV"}
          </button>
        ) : null}
      </div>
      <p className="text-sm text-muted-foreground">
        Totals per currency for a calendar window in your org timezone. Amounts are minor units (e.g.
        cents).
      </p>
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm">
          From
          <input
            type="date"
            className="ml-2 rounded border px-2 py-1 text-sm"
            value={from}
            onChange={(e) => setFrom(e.target.value)}
            aria-label="Period from date"
          />
        </label>
        <label className="text-sm">
          To
          <input
            type="date"
            className="ml-2 rounded border px-2 py-1 text-sm"
            value={to}
            onChange={(e) => setTo(e.target.value)}
            aria-label="Period to date"
          />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={comparePrevious}
            onChange={(e) => setComparePrevious(e.target.checked)}
          />
          Compare previous period
        </label>
      </div>
      {loadError ? (
        <p className="text-sm text-destructive" role="alert">
          {loadError}
        </p>
      ) : null}
      {exportTruncated ? (
        <p className="text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded px-3 py-2" role="status">
          Export was truncated at the server row limit. Download only includes the first portion of
          entries in this window.
        </p>
      ) : null}
      {loading && !summary ? (
        <p className="text-sm text-muted-foreground">Loading period totals…</p>
      ) : null}
      {summary?.currencies?.length ? (
        <ul className="space-y-3 text-sm">
          {summary.currencies.map((row) => {
            const delta = previousPeriodDeltaForCurrency(summary, row.currency);
            return (
              <li key={row.currency} className="rounded border p-3 font-mono">
                <p className="font-sans font-medium mb-1">{row.currency}</p>
                <p>
                  Gross {row.grossSales} · Net {row.netRevenue} · Tax {row.taxCollected} · Received{" "}
                  {row.received} · Txn {row.transactionCount}
                </p>
                {delta ? (
                  <p className="text-muted-foreground font-sans text-xs mt-1">
                    Δ net revenue {delta.netRevenue?.amountDelta ?? "—"}
                  </p>
                ) : null}
              </li>
            );
          })}
        </ul>
      ) : summary && !loading ? (
        <p className="text-sm text-muted-foreground">No activity in this period.</p>
      ) : null}
      {summary?.feesTracked === false || summary?.payoutsTracked === false ? (
        <p className="text-xs text-muted-foreground">
          {summary.feesTracked === false ? "Fees are not tracked yet. " : ""}
          {summary.payoutsTracked === false ? "Payouts are not tracked yet." : ""}
        </p>
      ) : null}
    </section>
  );
}