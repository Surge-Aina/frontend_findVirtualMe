import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { isLegacyFormsVersionHistoryA11yEnabled } from "@/shared/config/legacyFormsVersionHistoryA11y";
import { toast } from "react-toastify";
import {
  isVersionDiffDisabledError,
  portfolioApi,
} from "@/shared/api/portfolioApi";
import { formatDraftSourceLabel } from "./portfolioDraftEditor";
import { isVersionDiffEnabled } from "./versionDiffFlag";
import { isVersionHistoryRecoveryEnabled } from "@/shared/config/versionHistoryRecovery";
import {
  changeKindLabel,
  formatDiffValue,
  isDiffEmpty,
} from "./versionDiffDisplay";
import { withVersionRevertUnsavedWarning } from "./editorUnsavedChangesMessages";

function formatWhen(iso) {
  if (!iso) return "—";
  try {
    return new Date(iso).toLocaleString(undefined, {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return "—";
  }
}

export function PortfolioVersionHistoryPanel({
  portfolioId,
  draftsEnabled,
  onDraftRestored,
  hasUnsavedChanges = false,
}) {
  const versionHistoryA11y = isLegacyFormsVersionHistoryA11yEnabled();
  const versionDiffOn = isVersionDiffEnabled();
  const versionRecoveryOn = isVersionHistoryRecoveryEnabled();
  const previewHeadingRef = useRef(null);
  const previewOpenerRef = useRef(null);
  const [versions, setVersions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [reverting, setReverting] = useState(false);
  const [diffVersion, setDiffVersion] = useState(null);
  const [diffAgainst, setDiffAgainst] = useState("draft");
  const [diffData, setDiffData] = useState(null);
  const [diffLoading, setDiffLoading] = useState(false);
  const [diffError, setDiffError] = useState(null);
  const [pendingRecoveryVersion, setPendingRecoveryVersion] = useState(null);
  const [listLoadFailed, setListLoadFailed] = useState(false);
  const listRequestIdRef = useRef(0);
  const previewRequestIdRef = useRef(0);
  const diffRequestIdRef = useRef(0);
  const revertInFlightRef = useRef(false);

  const loadVersions = useCallback(async () => {
    if (!portfolioId || !draftsEnabled) return;
    const requestId = ++listRequestIdRef.current;
    setLoading(true);
    if (versionRecoveryOn) {
      setListLoadFailed(false);
    }
    try {
      const res = await portfolioApi.listVersions(portfolioId);
      if (versionRecoveryOn && requestId !== listRequestIdRef.current) return;
      setVersions(Array.isArray(res.data?.versions) ? res.data.versions : []);
    } catch {
      if (versionRecoveryOn) {
        if (requestId !== listRequestIdRef.current) return;
        setListLoadFailed(true);
      } else {
        toast.error("Could not load version history");
        setVersions([]);
      }
    } finally {
      if (!versionRecoveryOn || requestId === listRequestIdRef.current) {
        setLoading(false);
      }
    }
  }, [draftsEnabled, portfolioId, versionRecoveryOn]);

  useEffect(() => {
    loadVersions();
  }, [loadVersions]);

  const loadDiff = useCallback(
    async (versionNumber, against) => {
      if (!versionDiffOn || !portfolioId || versionNumber == null) return;
      const requestId = ++diffRequestIdRef.current;
      setDiffLoading(true);
      setDiffError(null);
      setDiffData(null);
      try {
        const res = await portfolioApi.getVersionDiff(portfolioId, versionNumber, { against });
        if (versionRecoveryOn && requestId !== diffRequestIdRef.current) return;
        setDiffData(res.data?.diff || null);
      } catch (err) {
        if (versionRecoveryOn && requestId !== diffRequestIdRef.current) return;
        if (isVersionDiffDisabledError(err)) {
          setDiffError("Version diff is not enabled on the server.");
        } else {
          setDiffError(err.response?.data?.error || "Could not load version diff");
        }
        setDiffData(null);
      } finally {
        if (!versionRecoveryOn || requestId === diffRequestIdRef.current) {
          setDiffLoading(false);
        }
      }
    },
    [portfolioId, versionDiffOn, versionRecoveryOn]
  );

  useEffect(() => {
    if (!versionDiffOn || diffVersion == null) return;
    loadDiff(diffVersion, diffAgainst);
  }, [versionDiffOn, diffVersion, diffAgainst, loadDiff]);

  useLayoutEffect(() => {
    if (!versionHistoryA11y || previewLoading || !preview) return;
    previewHeadingRef.current?.focus();
  }, [versionHistoryA11y, preview, previewLoading]);

  if (!draftsEnabled) return null;

  const closePreview = () => {
    setPreview(null);
    if (versionHistoryA11y && previewOpenerRef.current) {
      previewOpenerRef.current.focus();
      previewOpenerRef.current = null;
    }
  };

  const openPreview = async (versionNumber, openerButton) => {
    if (versionHistoryA11y && openerButton) {
      previewOpenerRef.current = openerButton;
    }
    const requestId = ++previewRequestIdRef.current;
    setPreviewLoading(true);
    try {
      const res = await portfolioApi.getVersion(portfolioId, versionNumber);
      if (versionRecoveryOn && requestId !== previewRequestIdRef.current) return;
      setPreview(res.data?.version || null);
    } catch {
      if (versionRecoveryOn && requestId !== previewRequestIdRef.current) return;
      toast.error("Could not load that version");
      setPreview(null);
    } finally {
      if (!versionRecoveryOn || requestId === previewRequestIdRef.current) {
        setPreviewLoading(false);
      }
    }
  };

  const openCompare = (versionNumber) => {
    setPreview(null);
    setDiffVersion(versionNumber);
    setDiffAgainst("draft");
  };

  const closeCompare = () => {
    setDiffVersion(null);
    setDiffData(null);
    setDiffError(null);
  };

  const handleRevert = async (versionNumber) => {
    const message = withVersionRevertUnsavedWarning(
      `Restore version ${versionNumber} into your working draft? ` +
        "The live site will not change until you publish.",
      hasUnsavedChanges
    );
    if (!window.confirm(message)) return;
    if (versionRecoveryOn && revertInFlightRef.current) return;
    if (versionRecoveryOn) revertInFlightRef.current = true;

    setReverting(true);
    try {
      const res = await portfolioApi.revertVersion(portfolioId, versionNumber);
      await onDraftRestored?.(res.data);
      await loadVersions();
      if (versionRecoveryOn && res.data?.previousVersionNumber != null) {
        setPendingRecoveryVersion(res.data.previousVersionNumber);
        toast.info(
          `Your previous draft was saved as version ${res.data.previousVersionNumber}. You can recover it below.`
        );
      } else {
        setPendingRecoveryVersion(null);
      }
      toast.success(`Version ${versionNumber} loaded into your draft`);
      closePreview();
      if (versionDiffOn) closeCompare();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to restore version");
    } finally {
      setReverting(false);
      if (versionRecoveryOn) revertInFlightRef.current = false;
    }
  };

  const handleRecoverPreviousDraft = async () => {
    if (pendingRecoveryVersion == null) return;
    const message = withVersionRevertUnsavedWarning(
      `Recover your previous working draft from version ${pendingRecoveryVersion}? ` +
        "This will replace your current draft.",
      hasUnsavedChanges
    );
    if (!window.confirm(message)) return;
    if (versionRecoveryOn && revertInFlightRef.current) return;
    if (versionRecoveryOn) revertInFlightRef.current = true;

    const recoveringVersion = pendingRecoveryVersion;
    setReverting(true);
    try {
      const res = await portfolioApi.revertVersion(portfolioId, recoveringVersion);
      await onDraftRestored?.(res.data);
      await loadVersions();
      if (versionRecoveryOn && res.data?.previousVersionNumber != null) {
        setPendingRecoveryVersion(res.data.previousVersionNumber);
      } else {
        setPendingRecoveryVersion(null);
      }
      toast.success(`Recovered draft from version ${recoveringVersion}`);
      closePreview();
      if (versionDiffOn) closeCompare();
    } catch (err) {
      toast.error(err.response?.data?.error || "Failed to recover previous draft");
    } finally {
      setReverting(false);
      if (versionRecoveryOn) revertInFlightRef.current = false;
    }
  };

  const previewSnapshot = preview?.snapshot;
  const againstOptions = [
    { value: "draft", label: "Working draft" },
    { value: "published", label: "Published site" },
    ...versions
      .filter((v) => v.versionNumber !== diffVersion)
      .map((v) => ({
        value: String(v.versionNumber),
        label: `Version ${v.versionNumber}`,
      })),
  ];

  return (
    <div className="bg-white dark:bg-neutral-900 rounded-xl shadow-sm border border-gray-200 dark:border-neutral-700 p-4 space-y-4">
      <div>
        <h3 className="font-semibold text-gray-900 dark:text-neutral-100 text-sm">Version history</h3>
        <p className="text-xs text-gray-500 dark:text-neutral-400 mt-1">
          {versionRecoveryOn
            ? "Saved versions (newest first), including published snapshots and saved draft changes. Preview or restore into your draft, then publish to go live."
            : "Published snapshots (newest first). Preview or restore into your draft, then publish to go live."}
        </p>
      </div>

      {versionRecoveryOn && listLoadFailed && !loading ? (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 dark:bg-red-950/30 p-3 space-y-2">
          <p className="text-xs text-red-800 dark:text-red-200">Could not load version history.</p>
          <button
            type="button"
            className="text-xs font-medium text-red-800 dark:text-red-200 underline"
            onClick={() => loadVersions()}
          >
            Retry
          </button>
        </div>
      ) : null}

      {versionRecoveryOn && pendingRecoveryVersion != null ? (
        <div
          className="rounded-lg border border-amber-200 dark:border-amber-900/60 bg-amber-50/60 dark:bg-amber-950/25 p-3 space-y-2"
          role="status"
          aria-label="Draft recovery"
        >
          <p className="text-xs text-amber-900 dark:text-amber-100">
            Before restoring, your working draft was saved as{" "}
            <span className="font-semibold tabular-nums">version {pendingRecoveryVersion}</span>.
            Recover it if you did not mean to replace your draft.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={reverting}
              className="text-xs font-medium text-amber-800 dark:text-amber-200 hover:underline disabled:opacity-50"
              aria-label={
                versionHistoryA11y
                  ? `Undo restore, recover previous draft from version ${pendingRecoveryVersion}`
                  : undefined
              }
              onClick={handleRecoverPreviousDraft}
            >
              Undo restore
            </button>
            <button
              type="button"
              className="text-xs text-gray-600 dark:text-neutral-400 hover:underline"
              onClick={() => setPendingRecoveryVersion(null)}
            >
              Dismiss
            </button>
          </div>
        </div>
      ) : null}

      {loading ? (
        <p className="text-sm text-gray-500 dark:text-neutral-400">Loading versions…</p>
      ) : versionRecoveryOn && listLoadFailed ? null : versions.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-neutral-400">No published versions yet.</p>
      ) : (
        <ul className="space-y-2" aria-label="Published versions">
          {versions.map((v) => (
            <li
              key={v.versionNumber}
              className="flex flex-wrap items-center gap-2 rounded-lg border border-gray-200 dark:border-neutral-600 px-3 py-2 text-sm"
            >
              <span className="font-medium text-gray-900 dark:text-neutral-100 tabular-nums">
                v{v.versionNumber}
              </span>
              <span className="text-xs text-gray-500 dark:text-neutral-400">
                {formatWhen(v.publishedAt)}
              </span>
              <span className="text-xs text-gray-500 dark:text-neutral-400">
                {formatDraftSourceLabel(v.source)}
              </span>
              <span className="flex-1" />
              <button
                type="button"
                className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
                aria-label={
                  versionHistoryA11y ? `Preview version ${v.versionNumber}` : undefined
                }
                onClick={(event) => openPreview(v.versionNumber, event.currentTarget)}
              >
                Preview
              </button>
              {versionDiffOn ? (
                <button
                  type="button"
                  className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
                  aria-label={
                    versionHistoryA11y ? `Compare version ${v.versionNumber}` : undefined
                  }
                  onClick={() => openCompare(v.versionNumber)}
                >
                  Compare
                </button>
              ) : null}
              <button
                type="button"
                disabled={reverting}
                className="text-xs font-medium text-amber-700 dark:text-amber-400 hover:underline disabled:opacity-50"
                aria-label={
                  versionHistoryA11y
                    ? `Restore to draft, version ${v.versionNumber}`
                    : undefined
                }
                onClick={() => handleRevert(v.versionNumber)}
              >
                Restore to draft
              </button>
            </li>
          ))}
        </ul>
      )}

      {versionDiffOn && (diffVersion != null || diffLoading) ? (
        <div
          className="rounded-lg border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50/40 dark:bg-indigo-950/20 p-3 space-y-3"
          aria-label="Version diff"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-sm font-semibold text-gray-900 dark:text-neutral-100">
              {diffLoading && diffVersion == null
                ? "Loading diff…"
                : `Compare version ${diffVersion}`}
            </h4>
            <button
              type="button"
              className="text-xs text-gray-500 hover:text-gray-800 dark:hover:text-neutral-200"
              onClick={closeCompare}
            >
              Close
            </button>
          </div>
          {diffVersion != null ? (
            <label className="flex flex-wrap items-center gap-2 text-xs text-gray-600 dark:text-neutral-300">
              <span className="font-medium">Against</span>
              <select
                className="rounded border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-900 px-2 py-1 text-xs"
                value={diffAgainst}
                onChange={(e) => setDiffAgainst(e.target.value)}
                aria-label="Compare against"
              >
                {againstOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          {diffLoading ? (
            <p className="text-sm text-gray-500 dark:text-neutral-400">Loading diff…</p>
          ) : diffError ? (
            <p className="text-sm text-amber-800 dark:text-amber-200" role="alert">
              {diffError}
            </p>
          ) : diffData && isDiffEmpty(diffData) ? (
            <p className="text-sm text-gray-600 dark:text-neutral-300">
              No differences from the selected comparison.
            </p>
          ) : diffData ? (
            <>
              <dl className="flex flex-wrap gap-3 text-xs" aria-label="Diff summary">
                {["added", "removed", "moved", "changed"].map((key) => (
                  <div
                    key={key}
                    className="rounded-md bg-white/80 dark:bg-neutral-900/80 border border-gray-200 dark:border-neutral-600 px-2 py-1"
                  >
                    <dt className="text-gray-400 capitalize">{key}</dt>
                    <dd className="font-semibold tabular-nums text-gray-900 dark:text-neutral-100">
                      {diffData.summary?.[key] ?? 0}
                    </dd>
                  </div>
                ))}
              </dl>
              <ul className="space-y-3 max-h-64 overflow-y-auto text-xs" aria-label="Diff changes">
                {(diffData.changes || []).map((change, index) => (
                  <li
                    key={`${change.kind}-${change.path}-${index}`}
                    className="rounded border border-gray-200 dark:border-neutral-600 bg-white dark:bg-neutral-900 p-2 space-y-1"
                  >
                    <p className="font-medium text-gray-800 dark:text-neutral-100">
                      {changeKindLabel(change.kind)}
                      {change.sectionType ? ` · ${change.sectionType}` : ""}
                      {change.path ? ` · ${change.path}` : ""}
                    </p>
                    <p className="text-gray-500 dark:text-neutral-400 whitespace-pre-wrap break-words">
                      <span className="font-medium text-gray-600 dark:text-neutral-300">Before: </span>
                      {formatDiffValue(change.before)}
                    </p>
                    <p className="text-gray-500 dark:text-neutral-400 whitespace-pre-wrap break-words">
                      <span className="font-medium text-gray-600 dark:text-neutral-300">After: </span>
                      {formatDiffValue(change.after)}
                    </p>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
        </div>
      ) : null}

      {(preview || previewLoading) && (
        <div
          className="rounded-lg border border-gray-200 dark:border-neutral-600 bg-gray-50 dark:bg-neutral-800/80 p-3 space-y-2"
          {...(versionHistoryA11y && preview?.versionNumber != null
            ? { role: "region", "aria-label": `Preview of version ${preview.versionNumber}` }
            : {})}
        >
          <div className="flex items-center justify-between gap-2">
            <h4
              ref={versionHistoryA11y ? previewHeadingRef : undefined}
              tabIndex={versionHistoryA11y ? -1 : undefined}
              className="text-sm font-semibold text-gray-900 dark:text-neutral-100"
            >
              {previewLoading
                ? "Loading preview…"
                : `Preview — version ${preview?.versionNumber}`}
            </h4>
            <button
              type="button"
              className="text-xs text-gray-500 hover:text-gray-800 dark:hover:text-neutral-200"
              onClick={closePreview}
            >
              Close
            </button>
          </div>
          {previewSnapshot ? (
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-xs text-gray-600 dark:text-neutral-300">
              <div>
                <dt className="text-gray-400">Title</dt>
                <dd className="font-medium text-gray-800 dark:text-neutral-100 truncate">
                  {previewSnapshot.title || "Untitled"}
                </dd>
              </div>
              <div>
                <dt className="text-gray-400">Visibility</dt>
                <dd className="capitalize">{previewSnapshot.visibility || "private"}</dd>
              </div>
              <div>
                <dt className="text-gray-400">Sections</dt>
                <dd>{(previewSnapshot.sections || []).length}</dd>
              </div>
              <div>
                <dt className="text-gray-400">Published</dt>
                <dd>{formatWhen(preview?.publishedAt)}</dd>
              </div>
            </dl>
          ) : null}
          {preview && !previewLoading ? (
            <button
              type="button"
              disabled={reverting}
              className="text-xs font-medium text-amber-700 dark:text-amber-400 hover:underline disabled:opacity-50"
              onClick={() => handleRevert(preview.versionNumber)}
            >
              Restore this version to draft
            </button>
          ) : null}
        </div>
      )}
    </div>
  );
}