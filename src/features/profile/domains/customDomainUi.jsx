import { useEffect, useRef, useState } from "react";

export function recordName(record) {
  if (!record || typeof record !== "object") return "";
  return record.host || record.name || record.domain || "";
}

export function recordValue(record) {
  if (!record || typeof record !== "object") return "";
  return record.value || record.cname_target || "";
}

export function recordType(record) {
  if (!record || typeof record !== "object") return "TXT";
  return record.type || "TXT";
}

function LegacyCopyButton({ value, label = "Copy" }) {
  const [copied, setCopied] = useState(false);

  const onCopy = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={onCopy}
      className="px-2 py-1 text-xs rounded border border-gray-300 dark:border-neutral-600 text-gray-700 dark:text-neutral-300 hover:bg-gray-50 dark:hover:bg-neutral-800"
      aria-label={`Copy ${label}`}
    >
      {copied ? "Copied" : label}
    </button>
  );
}

function RecoveryCopyButton({
  value,
  label,
  recordTypeName,
  recordHost,
  onAnnounce,
  onCopyFailed,
}) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  const accessibleName = `${label} for ${recordTypeName} ${recordHost}`;

  const onCopy = async () => {
    try {
      if (!navigator.clipboard?.writeText) {
        onCopyFailed?.("Copy is not available in this browser.");
        return;
      }
      await navigator.clipboard.writeText(value);
      setCopied(true);
      onAnnounce?.(`${label} copied for ${recordTypeName} ${recordHost}`);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      timerRef.current = setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
      onCopyFailed?.(`Could not copy ${label.toLowerCase()} for ${recordTypeName} ${recordHost}.`);
    }
  };

  return (
    <button
      type="button"
      onClick={onCopy}
      className="px-2 py-1 text-xs rounded border border-gray-300 dark:border-neutral-600 text-gray-700 dark:text-neutral-300 hover:bg-gray-50 dark:hover:bg-neutral-800"
      aria-label={accessibleName}
    >
      {copied ? "Copied" : label}
    </button>
  );
}

function DnsCopyStatusAnnouncer({ message, error }) {
  if (!message && !error) return null;
  if (error) {
    return (
      <div role="alert" className="sr-only">
        {error}
      </div>
    );
  }
  return (
    <div role="status" aria-live="polite" className="sr-only">
      {message}
    </div>
  );
}

function LegacyDnsRecordsTable({ records }) {
  const rows = Array.isArray(records) ? records.filter((r) => recordName(r) || recordValue(r)) : [];
  if (rows.length === 0) return null;

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-neutral-600">
      <table className="w-full text-sm text-left">
        <thead className="bg-gray-50 dark:bg-neutral-800 text-gray-600 dark:text-neutral-400">
          <tr>
            <th className="px-3 py-2 font-medium">Type</th>
            <th className="px-3 py-2 font-medium">Name</th>
            <th className="px-3 py-2 font-medium">Value</th>
            <th className="px-3 py-2 font-medium w-20"> </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-neutral-700 bg-white dark:bg-neutral-900">
          {rows.map((record, idx) => {
            const type = recordType(record);
            const name = recordName(record);
            const value = recordValue(record);
            return (
              <tr key={`${type}-${name}-${idx}`}>
                <td className="px-3 py-2 font-mono text-gray-900 dark:text-neutral-100">{type}</td>
                <td className="px-3 py-2 font-mono text-gray-900 dark:text-neutral-100 break-all">{name}</td>
                <td className="px-3 py-2 font-mono text-gray-900 dark:text-neutral-100 break-all">{value}</td>
                <td className="px-3 py-2">
                  <LegacyCopyButton value={value} label="Copy value" />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function RecoveryDnsRecordsTable({ records }) {
  const rows = Array.isArray(records) ? records.filter((r) => recordName(r) || recordValue(r)) : [];
  const [announcement, setAnnouncement] = useState("");
  const [copyError, setCopyError] = useState("");

  if (rows.length === 0) return null;

  return (
    <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-neutral-600">
      <DnsCopyStatusAnnouncer message={announcement} error={copyError} />
      <table className="w-full text-sm text-left">
        <thead className="bg-gray-50 dark:bg-neutral-800 text-gray-600 dark:text-neutral-400">
          <tr>
            <th scope="col" className="px-3 py-2 font-medium">
              Type
            </th>
            <th scope="col" className="px-3 py-2 font-medium">
              Name
            </th>
            <th scope="col" className="px-3 py-2 font-medium">
              Value
            </th>
            <th scope="col" className="px-3 py-2 font-medium w-32">
              {" "}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-neutral-700 bg-white dark:bg-neutral-900">
          {rows.map((record, idx) => {
            const type = recordType(record);
            const name = recordName(record);
            const value = recordValue(record);
            return (
              <tr key={`${type}-${name}-${idx}`}>
                <td className="px-3 py-2 font-mono text-gray-900 dark:text-neutral-100">{type}</td>
                <td className="px-3 py-2 font-mono text-gray-900 dark:text-neutral-100 break-all">{name}</td>
                <td className="px-3 py-2 font-mono text-gray-900 dark:text-neutral-100 break-all">{value}</td>
                <td className="px-3 py-2 flex flex-col gap-1 sm:flex-row sm:gap-2">
                  <RecoveryCopyButton
                    value={name}
                    label="Copy name"
                    recordTypeName={type}
                    recordHost={name}
                    onAnnounce={(msg) => {
                      setCopyError("");
                      setAnnouncement(msg);
                    }}
                    onCopyFailed={(msg) => {
                      setAnnouncement("");
                      setCopyError(msg);
                    }}
                  />
                  <RecoveryCopyButton
                    value={value}
                    label="Copy value"
                    recordTypeName={type}
                    recordHost={name}
                    onAnnounce={(msg) => {
                      setCopyError("");
                      setAnnouncement(msg);
                    }}
                    onCopyFailed={(msg) => {
                      setAnnouncement("");
                      setCopyError(msg);
                    }}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function DnsRecordsTable({ records, recoveryEnabled = false }) {
  if (recoveryEnabled) {
    return <RecoveryDnsRecordsTable records={records} />;
  }
  return <LegacyDnsRecordsTable records={records} />;
}

export function ApexGuidancePanel({ apexGuidance }) {
  if (!apexGuidance || typeof apexGuidance !== "object") return null;

  return (
    <div className="mt-4 rounded-lg border border-amber-200 dark:border-amber-900/50 bg-amber-50 dark:bg-amber-950/30 p-4 text-sm text-amber-950 dark:text-amber-100/90 space-y-2">
      <p className="font-medium text-amber-900 dark:text-amber-200">Apex domain guidance</p>
      {apexGuidance.preferred && <p>{apexGuidance.preferred}</p>}
      {apexGuidance.fallback && <p>{apexGuidance.fallback}</p>}
      {apexGuidance.note && <p>{apexGuidance.note}</p>}
      {apexGuidance.redirectWwwTo && (
        <p>
          Point visitors at <span className="font-mono">{apexGuidance.redirectWwwTo}</span> for the live site.
        </p>
      )}
    </div>
  );
}

const STATUS_STYLES = {
  pending: "bg-amber-100 text-amber-900 dark:bg-amber-950/50 dark:text-amber-200",
  active: "bg-green-100 text-green-900 dark:bg-green-950/50 dark:text-green-200",
  failed: "bg-red-100 text-red-900 dark:bg-red-950/50 dark:text-red-200",
};

export function formatStoredDomainStatus(status) {
  const raw = String(status || "").trim();
  if (!raw) return null;
  const lower = raw.toLowerCase();
  if (lower === "active") return "Active";
  if (lower === "pending" || lower.includes("pending")) return "Pending";
  if (lower.includes("fail")) return "Failed";
  return raw.charAt(0).toUpperCase() + raw.slice(1);
}

export function DomainStoredStatusBadge({ status }) {
  const label = formatStoredDomainStatus(status);
  if (!label) return null;
  const lower = String(status || "").toLowerCase();
  const styleKey = lower.includes("fail") ? "failed" : lower === "active" ? "active" : "pending";
  const style = STATUS_STYLES[styleKey] || STATUS_STYLES.pending;

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${style}`}
      data-testid="domain-stored-status"
    >
      {label}
    </span>
  );
}

export function DomainVerifyStatus({ status, reason }) {
  if (!status) return null;
  const label = status.charAt(0).toUpperCase() + status.slice(1);
  const style = STATUS_STYLES[status] || STATUS_STYLES.pending;

  return (
    <div className="mt-2 text-sm" data-testid="domain-verify-status">
      <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${style}`}>
        {label}
      </span>
      {reason ? <p className="mt-1 text-gray-600 dark:text-neutral-400">{reason}</p> : null}
    </div>
  );
}

/**
 * Interprets POST /api/domains/verify/:domain responses without changing the Vercel UX contract.
 */
export function interpretDomainVerifyResult(httpStatus, data) {
  if (data?.provider === "cloudflare") {
    if (httpStatus === 200 && (data.status === "active" || !data.status)) {
      return { kind: "cloudflare", outcome: "active", toast: "success", message: data.message };
    }
    if (httpStatus === 202 || data.status === "pending") {
      return {
        kind: "cloudflare",
        outcome: "pending",
        toast: "info",
        message: data.message || "DNS verification pending",
        status: "pending",
        reason: data.reason,
      };
    }
    return {
      kind: "cloudflare",
      outcome: data.status || "failed",
      toast: "error",
      message: data.message || "DNS verification failed",
      status: data.status || "failed",
      reason: data.reason,
    };
  }

  if (httpStatus >= 200 && httpStatus < 300) {
    return { kind: "vercel", outcome: "active", toast: "success", message: data?.message };
  }

  return {
    kind: "vercel",
    outcome: "failed",
    toast: "error",
    message: data?.message || "DNS verification failed",
    details: data?.details,
  };
}