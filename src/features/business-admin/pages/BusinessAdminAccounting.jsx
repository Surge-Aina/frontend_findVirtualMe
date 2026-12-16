import { useCallback, useContext, useEffect, useState } from "react";
import { AccountContext } from "@/shared/context/AccountContext";
import { AuthContext } from "@/shared/context/AuthContext";
import { canReadAccounting } from "@/features/business-admin/accountAccess";
import { isAccountTeamsEnabled } from "@/shared/config/accountTeams";
import { isSharedAdminAccountingModuleEnabled } from "@/shared/config/sharedAdminAccounting";
import { sharedAdminAccountingApi } from "@/shared/api/sharedAdminAccountingApi";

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
  const enabled = isSharedAdminAccountingModuleEnabled();
  const teamsOn = isAccountTeamsEnabled();
  const [settings, setSettings] = useState(null);
  const [periodLock, setPeriodLock] = useState(null);
  const [ledger, setLedger] = useState({ items: [] });
  const [documents, setDocuments] = useState({ items: [] });
  const [history, setHistory] = useState({ items: [] });
  const [error, setError] = useState("");
  const [timezone, setTimezone] = useState("UTC");
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!enabled || !teamsOn || !activeAccountId || !canAccountingRead) return;
    setLoading(true);
    setError("");
    try {
      const [settingsRes, lockRes, ledgerRes, docsRes, histRes] = await Promise.all([
        sharedAdminAccountingApi.getSettings(activeAccountId),
        sharedAdminAccountingApi.getPeriodLock(activeAccountId),
        sharedAdminAccountingApi.listLedger(activeAccountId, { limit: 25 }),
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
      setError(err?.response?.data?.detail || err?.message || "Could not load accounting");
    } finally {
      setLoading(false);
    }
  }, [activeAccountId, canAccountingRead, enabled, teamsOn]);

  useEffect(() => {
    load();
  }, [load]);

  const saveTimezone = async () => {
    if (!activeAccountId) return;
    setError("");
    try {
      await sharedAdminAccountingApi.updateSettings(activeAccountId, { timezone });
      await load();
    } catch (err) {
      setError(err?.response?.data?.detail || err?.message || "Could not save timezone");
    }
  };

  if (!enabled) return <ModuleOff />;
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

  return (
    <div className="space-y-8 p-6">
      <div>
        <h1 className="text-2xl font-semibold">Accounting</h1>
        <p className="text-sm text-muted-foreground">
          Ledger, documents, period lock, and org timezone (module flag off by default).
        </p>
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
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
          <button type="button" className="rounded bg-primary px-3 py-1 text-sm text-primary-foreground" onClick={saveTimezone}>
            Save
          </button>
        </div>
        {periodLock?.closedThrough ? (
          <p className="text-xs text-muted-foreground">
            Books closed through {periodLock.closedThrough} (timezone locked after close).
          </p>
        ) : null}
      </section>

      <section className="rounded-lg border p-4">
        <h2 className="mb-2 font-medium">Ledger (latest)</h2>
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