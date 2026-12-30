import { useEffect, useId, useRef, useState } from "react";
import axiosAuth from "@/shared/api/axiosAuth";
import { usePortfolioEditorId } from "./context/PortfolioEditorContext";
import { editorLabelClass, editorInputClass } from "./portfolioEditorFieldClasses";
import { isImageFieldEditRecoveryEnabled } from "./imageFieldEditRecoveryFlag";

const ACCEPT = "image/jpeg,image/png,image/webp,image/gif";
const MAX_BYTES = 5 * 1024 * 1024;

/**
 * Text URL field + upload to S3 (portfolios/&lt;id&gt;/...) for the v2 portfolio editor.
 */
export function ImageFieldEditor({ label, value, onChange, placeholder }) {
  const recoveryEnabled = isImageFieldEditRecoveryEnabled();
  const { portfolioId } = usePortfolioEditorId();
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);
  const [brokenThumbUrl, setBrokenThumbUrl] = useState(null);
  const [uploadStatus, setUploadStatus] = useState("");
  const valueRef = useRef(value || "");
  const portfolioIdRef = useRef(portfolioId);
  const uploadInFlightRef = useRef(false);
  const mountedRef = useRef(true);
  const textInputId = useId();
  const errorId = useId();
  const uploadStatusId = useId();

  const url = value || "";
  const showThumb = /^https?:\/\//i.test(url.trim());

  useEffect(() => {
    if (!recoveryEnabled) return undefined;
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, [recoveryEnabled]);

  useEffect(() => {
    valueRef.current = url;
    setBrokenThumbUrl((prev) => (prev && prev !== url.trim() ? null : prev));
  }, [url]);

  useEffect(() => {
    portfolioIdRef.current = portfolioId;
  }, [portfolioId]);

  const openFilePicker = () => {
    fileInputRef.current?.click();
  };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (recoveryEnabled) {
      if (uploadInFlightRef.current) return;
      if (file.size === 0) {
        setError("Choose a non-empty image file.");
        return;
      }
    }

    if (!portfolioId) {
      setError("Portfolio ID is missing; save and reload if this persists.");
      return;
    }

    if (file.size > MAX_BYTES) {
      setError("Image must be 5 MB or smaller.");
      return;
    }

    if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
      setError("Use JPEG, PNG, WebP, or GIF.");
      return;
    }

    const snapshotValue = valueRef.current;
    const snapshotPortfolioId = portfolioIdRef.current;

    setError(null);
    if (recoveryEnabled) {
      setUploadStatus("");
      uploadInFlightRef.current = true;
    }
    setUploading(true);
    try {
      const { data } = await axiosAuth.post("/api/media/s3-upload-url", {
        fileType: file.type,
        portfolioId,
        contentLength: file.size,
      });

      const { uploadUrl, publicUrl } = data;
      if (!uploadUrl || !publicUrl) {
        throw new Error("Invalid upload response");
      }

      const putRes = await fetch(uploadUrl, {
        method: "PUT",
        headers: {
          "Content-Type": file.type,
        },
        body: file,
      });

      if (!putRes.ok) {
        throw new Error(`Upload failed (${putRes.status})`);
      }

      if (recoveryEnabled && !mountedRef.current) return;

      if (recoveryEnabled) {
        const valueUnchanged = valueRef.current === snapshotValue;
        const portfolioUnchanged = portfolioIdRef.current === snapshotPortfolioId;
        if (valueUnchanged && portfolioUnchanged) {
          onChange(publicUrl);
          setUploadStatus("Image uploaded.");
        } else {
          setUploadStatus("Upload finished; the current URL was kept.");
        }
        return;
      }

      onChange(publicUrl);
    } catch (err) {
      if (recoveryEnabled && !mountedRef.current) return;
      const msg =
        err.response?.data?.error ||
        err.message ||
        "Upload failed";
      setError(typeof msg === "string" ? msg : "Upload failed");
    } finally {
      if (!recoveryEnabled || mountedRef.current) {
        setUploading(false);
      }
      if (recoveryEnabled) {
        uploadInFlightRef.current = false;
      }
    }
  };

  const handlePreviewError = (e) => {
    if (recoveryEnabled) {
      setBrokenThumbUrl(url.trim());
      return;
    }
    e.target.style.display = "none";
  };

  const controlsRowClass = recoveryEnabled
    ? "flex flex-wrap items-center gap-2"
    : "flex items-center gap-2";

  const thumbWrapClass = recoveryEnabled
    ? "shrink-0 w-24 h-24 rounded-lg border border-gray-200 dark:border-neutral-600 overflow-hidden bg-gray-50 dark:bg-neutral-800 flex flex-col"
    : "shrink-0 w-24 h-24 rounded-lg border border-gray-200 dark:border-neutral-600 overflow-hidden bg-gray-50 dark:bg-neutral-800";

  const thumbBroken = recoveryEnabled && brokenThumbUrl === url.trim();

  return (
    <div>
      {recoveryEnabled ? (
        <label htmlFor={textInputId} className={editorLabelClass}>
          {label}
        </label>
      ) : (
        <label className={editorLabelClass}>{label}</label>
      )}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:gap-3">
        <div className="flex-1 min-w-0 space-y-2">
          <input
            id={recoveryEnabled ? textInputId : undefined}
            type="text"
            placeholder={placeholder}
            className={editorInputClass}
            value={url}
            onChange={(e) => onChange(e.target.value)}
            aria-describedby={
              recoveryEnabled
                ? [error ? errorId : null, uploadStatus ? uploadStatusId : null].filter(Boolean).join(" ") ||
                  undefined
                : undefined
            }
            aria-invalid={recoveryEnabled && error ? true : undefined}
          />
          <div className={controlsRowClass}>
            <input ref={fileInputRef} type="file" accept={ACCEPT} className="hidden" onChange={handleFile} />
            <button
              type="button"
              disabled={uploading || !portfolioId}
              onClick={recoveryEnabled ? openFilePicker : () => fileInputRef.current?.click()}
              className="inline-flex items-center justify-center px-3 py-1.5 text-sm font-medium rounded-lg border border-gray-300 dark:border-neutral-600 bg-white dark:bg-neutral-800 text-gray-700 dark:text-neutral-200 hover:bg-gray-50 dark:hover:bg-neutral-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {uploading ? (
                <span className="inline-flex items-center gap-2">
                  <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-gray-300 border-t-blue-600" />
                  Uploading…
                </span>
              ) : (
                "Upload image"
              )}
            </button>
            {!portfolioId && (
              <span className="text-xs text-amber-600 dark:text-amber-400">Save portfolio first to upload.</span>
            )}
          </div>
        </div>
        {showThumb && (
          <div className={thumbWrapClass}>
            {!thumbBroken ? (
              <img
                key={recoveryEnabled ? url.trim() : undefined}
                src={url.trim()}
                alt=""
                className="w-full h-full object-cover"
                onError={handlePreviewError}
              />
            ) : null}
          </div>
        )}
      </div>
      {error &&
        (recoveryEnabled ? (
          <p id={errorId} role="alert" className="text-red-500 dark:text-red-400 text-sm mt-1">
            {error}
          </p>
        ) : (
          <p className="text-red-500 dark:text-red-400 text-sm mt-1">{error}</p>
        ))}
      {recoveryEnabled && uploadStatus ? (
        <p id={uploadStatusId} role="status" className="sr-only">
          {uploadStatus}
        </p>
      ) : null}
    </div>
  );
}