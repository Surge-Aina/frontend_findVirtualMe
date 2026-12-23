import { useCallback, useContext, useEffect, useState } from "react";
import { AccountContext } from "@/shared/context/AccountContext";
import { AuthContext } from "@/shared/context/AuthContext";
import { canReadAccounting } from "@/features/business-admin/accountAccess";
import { isAccountTeamsEnabled } from "@/shared/config/accountTeams";
import { isSharedAdminAccountingModuleEnabled } from "@/shared/config/sharedAdminAccounting";
import { isSharedAdminAccountingV2Enabled } from "@/shared/config/sharedAdminAccountingV2";
import PeriodTaxSummary from "../accounting/PeriodTaxSummary";
import { sharedAdminAccountingApi } from "@/shared/api/sharedAdminAccountingApi";
import { sharedAdminUsersRolesApi } from "@/shared/api/sharedAdminUsersRolesApi";
import {
  accountingErrorMessage,
  LEDGER_CURRENCY_OPTIONS,
  periodClosedBooksMessage,
  periodLockCloseConfirmCopy,
  periodLockReopenConfirmCopy,
} from "../accounting/accountingMessages";
import { isSharedAdminModuleDisabledError } from "../sharedAdminModuleGuard";

function ModuleOff() {
  return (
    <p className="text-sm text-muted-foreground">
      Accounting is disabled for this environment. Enable{" "}
      <code className="text-xs">VITE_SHARED_ADMIN_ACCOUNTING_MODULE_ENABLED=true</code> to use it.
    </p>
  );
}

export default function BusinessAdminAccounting() {
  const { activeAccountId, activeAccount } = useContext(AccountContext);
  const { user } = useContext(AuthContext);
  const canAccountingRead = canReadAccounting(activeAccount, user);
  const canAccountingClose =
    user?.role === "super_admin" || activeAccount?.role === "account_admin";
  const enabled = isSharedAdminAccountingModuleEnabled();
  const accountingV2On = isSharedAdminAccountingV2Enabled();
  const teamsOn = isAccountTeamsEnabled();
  const [settings, setSettings] = useState(null);
  const [periodLock, setPeriodLock] = useState(null);
  const [ledger, setLedger] = useState({ items: [] });
  const [documents, setDocuments] = useState({ items: [] });
  const [history, setHistory] = useState({ items: [] });
  const [error, setError] = useState("");
  const [timezone, setTimezone] = useState("UTC");
  const [loading, setLoading] = useState(false);
  const [ledgerCurrency, setLedgerCurrency] = useState("");
  const [closeDate, setCloseDate] = useState("");
  const [reopenReason, setReopenReason] = useState("");
  const [exporting, setExporting] = useState(false);
  const [permissions, setPermissions] = useState([]);
  const [moduleDisabledServer, setModuleDisabledServer] = useState(false);

  const canExportLedger = permissions.includes("accounting:export");

  const load = useCallback(async () => {
    if (!enabled || !teamsOn || !activeAccountId || !canAccountingRead) return;
    setLoading(true);
    setError("");
    setModuleDisabledServer(false);
    const ledgerParams = ledgerCurrency
      ? { limit: 25, currency: ledgerCurrency }
      : { limit: 25 };
    try {
      const [settingsRes, lockRes, ledgerRes, docsRes, histRes] = await Promise.all([
        sharedAdminAccountingApi.getSettings(activeAccountId),
        sharedAdminAccountingApi.getPeriodLock(activeAccountId),
        sharedAdminAccountingApi.listLedger(activeAccountId, ledgerParams),
        sharedAdminAccountingApi.listDocuments(activeAccountId, { limit: 25 }),
        sharedAdminAccountingApi.listPeriodHistory(activeAccountId, { limit: 10 }),
      ]);
      setSettings(settingsRes.data);
      setTimezone(settingsRes.data?.timezone || "UTC");
      setPeriodLock(lockRes.data);
      setLedger(ledgerRes.data || { items: [] });
      setDocuments(docsRes.data || { items: [] });
      setHistory(histRes.data || { items: [] });
    } catch (err) {
      if (isSharedAdminModuleDisabledError(err)) {
        setModuleDisabledServer(true);
        return;
      }
      setError(accountingErrorMessage(err, "Could not load accounting"));
    } finally {
      setLoading(false);
    }
  }, [activeAccountId, canAccountingRead, enabled, ledgerCurrency, teamsOn]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!enabled || !teamsOn || !activeAccountId || !canAccountingRead) {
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
      } catch (_err) {
        if (!cancelled) setPermissions([]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeAccountId, canAccountingRead, enabled, teamsOn]);

  const saveTimezone = async () => {
    if (!activeAccountId) return;
    setError("");
    try {
      await sharedAdminAccountingApi.updateSettings(activeAccountId, { timezone });
      await load();
    } catch (err) {
      setError(accountingErrorMessage(err, "Could not save timezone"));
    }
  };

  const exportLedgerCsv = async () => {
    if (!activeAccountId) return;
    setExporting(true);
    setError("");
    try {
      const params = ledgerCurrency ? { currency: ledgerCurrency } : {};
      const res = await sharedAdminAccountingApi.exportLedgerCsv(activeAccountId, params);
      const blob = new Blob([res.data], { type: "text/csv" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = ledgerCurrency
        ? `ledger-${ledgerCurrency.toLowerCase()}.csv`
        : "ledger.csv";
      link.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(accountingErrorMessage(err, "Could not export ledger"));
    } finally {
      setExporting(false);
    }
  };

  const applyPeriodLock = async (body) => {
    if (!activeAccountId) return;
    setError("");
    try {
      await sharedAdminAccountingApi.setPeriodLock(activeAccountId, body);
      await load();
    } catch (err) {
      setError(accountingErrorMessage(err, "Could not update period lock"));
    }
  };

  const onCloseBooks = async () => {
    const date = closeDate.trim();
    if (!date) {
      setError("Choose a close date before today in your workspace timezone.");
      return;
    }
    const confirmed = window.confirm(
      periodLockCloseConfirmCopy({ date, timezone: settings?.timezone || timezone })
    );
    if (!confirmed) return;
    await applyPeriodLock({ closedThrough: date });
    setCloseDate("");
  };

  const onReopenBooks = async () => {
    const reason = reopenReason.trim();
    if (!reason) {
      setError("A reason is required to reopen the books.");
      return;
    }
    const nextDate = closeDate.trim() || null;
    const confirmed = window.confirm(periodLockReopenConfirmCopy({ date: nextDate }));
    if (!confirmed) return;
    await applyPeriodLock({ closedThrough: nextDate, reason });
    setReopenReason("");
    setCloseDate("");
  };

  if (!enabled) return <ModuleOff />;
  if (moduleDisabledServer) {
    return (
      <div className="space-y-4 p-6" role="status">
        <h1 className="text-2xl font-semibold">Accounting</h1>
        <p className="text-sm text-muted-foreground">
          Accounting is disabled on the server for this environment.
        </p>
      </div>
    );
  }
  if (!canAccountingRead) {
    return (
      <div className="space-y-4 p-6">
        <h1 className="text-2xl font-semibold">Accounting</h1>
        <p className="text-sm text-muted-foreground">
          Your role does not include accounting access. Ask an account admin if you need ledger or
          documents.
        </p>
      </div>
    );
  }

  const closedThrough = periodLock?.closedThrough;

  return (
    <div className="space-y-8 p-6">
      <div>
        <h1 className="text-2xl font-semibold">Accounting</h1>
        <p className="text-sm text-muted-foreground">
          Ledger, documents, period lock, and org timezone (module flag off by default).
        </p>
      </div>
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
      {loading && !settings ? <p className="text-sm text-muted-foreground">Loading…</p> : null}

      <section className="space-y-2 rounded-lg border p-4">
        <h2 className="font-medium">Timezone</h2>
        <div className="flex flex-wrap items-end gap-2">
          <label className="text-sm">
            IANA timezone
            <input
              className="ml-2 rounded border px-2 py-1 text-sm"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
            />
          </label>
          <button
            type="button"
            className="rounded bg-primary px-3 py-1 text-sm text-primary-foreground"
            onClick={saveTimezone}
          >
            Save
          </button>
        </div>
        {closedThrough ? (
          <p className="text-sm text-muted-foreground">
            {periodClosedBooksMessage(closedThrough)}
          </p>
        ) : (
          <p className="text-xs text-muted-foreground">No period is closed yet.</p>
        )}
      </section>

      {accountingV2On ? (
        <PeriodTaxSummary orgId={activeAccountId} canExport={canExportLedger} />
      ) : null}

      {canAccountingClose ? (
        <section className="space-y-3 rounded-lg border p-4">
          <h2 className="font-medium">Period lock</h2>
          <p className="text-sm text-muted-foreground">
            Close through an earlier calendar day (before today in org timezone) or reopen with a
            required reason.
          </p>
          <div className="flex flex-wrap items-end gap-2">
            <label className="text-sm">
              Through date
              <input
                type="date"
                className="ml-2 rounded border px-2 py-1 text-sm"
                value={closeDate}
                onChange={(e) => setCloseDate(e.target.value)}
              />
            </label>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="rounded border px-3 py-1 text-sm"
              onClick={onCloseBooks}
            >
              Close books
            </button>
          </div>
          <div className="space-y-2 pt-2 border-t">
            <label className="block text-sm">
              Reopen reason
              <input
                className="mt-1 w-full max-w-md rounded border px-2 py-1 text-sm"
                value={reopenReason}
                onChange={(e) => setReopenReason(e.target.value)}
                placeholder="Why reopen this period?"
              />
            </label>
            <button
              type="button"
              className="rounded border border-amber-600 text-amber-800 px-3 py-1 text-sm"
              onClick={onReopenBooks}
            >
              Reopen books
            </button>
          </div>
        </section>
      ) : null}

      <section className="rounded-lg border p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-medium">Ledger (latest)</h2>
          <div className="flex flex-wrap items-center gap-2">
            <label className="text-sm">
              Currency
              <select
                className="ml-2 rounded border px-2 py-1 text-sm"
                value={ledgerCurrency}
                onChange={(e) => setLedgerCurrency(e.target.value)}
              >
                {LEDGER_CURRENCY_OPTIONS.map((code) => (
                  <option key={code || "all"} value={code}>
                    {code || "All currencies"}
                  </option>
                ))}
              </select>
            </label>
            {canExportLedger ? (
              <button
                type="button"
                className="rounded border px-3 py-1 text-sm"
                disabled={exporting}
                onClick={exportLedgerCsv}
              >
                {exporting ? "Exporting…" : "Export CSV"}
              </button>
            ) : null}
          </div>
        </div>
        {ledger.items?.length ? (
          <ul className="space-y-1 text-sm font-mono">
            {ledger.items.map((row) => (
              <li key={row.id}>
                {row.type} · {row.orderNumber} · {row.amount} {row.currency}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">No ledger entries yet.</p>
        )}
      </section>

      <section className="rounded-lg border p-4">
        <h2 className="mb-2 font-medium">Documents</h2>
        {documents.items?.length ? (
          <ul className="space-y-1 text-sm">
            {documents.items.map((doc) => (
              <li key={doc.id}>
                {doc.number} ({doc.kind}) — order {doc.orderId}
                {doc.voided ? " · voided" : ""}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">No documents issued yet.</p>
        )}
      </section>

      <section className="rounded-lg border p-4">
        <h2 className="mb-2 font-medium">Period lock history</h2>
        {history.items?.length ? (
          <ul className="space-y-1 text-sm">
            {history.items.map((row) => (
              <li key={row.id}>
                {row.action} → {row.closedThrough || "open"} ({new Date(row.at).toLocaleString()})
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">No closes recorded yet.</p>
        )}
      </section>
    </div>
  );
}