import { useState } from "react";
import { FaDownload } from "react-icons/fa";
import { isCodeExportEnabled } from "./codeExportFlag";
import {
  CODE_EXPORT_DISABLED_MESSAGE,
  downloadSiteCodeExport,
  isCodeExportDisabledError,
} from "@/shared/api/portfolioApi";

export default function PortfolioCodeExportButton({
  portfolioId,
  exportSource = "published",
  className = "",
}) {
  const exportEnabled = isCodeExportEnabled();
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState("");

  if (!exportEnabled) {
    return null;
  }

  const handleDownload = async () => {
    if (!portfolioId || downloading) return;
    setError("");
    setDownloading(true);
    try {
      await downloadSiteCodeExport(portfolioId, { source: exportSource });
    } catch (err) {
      setError(
        isCodeExportDisabledError(err)
          ? CODE_EXPORT_DISABLED_MESSAGE
          : err?.message || "Could not download site code."
      );
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className={`inline-flex flex-col items-end gap-1 ${className}`}>
      <button
        type="button"
        onClick={handleDownload}
        disabled={downloading || !portfolioId}
        className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 border border-gray-300 dark:border-neutral-600 rounded-lg text-gray-700 dark:text-neutral-200 hover:bg-gray-50 dark:hover:bg-neutral-800 disabled:opacity-50 text-sm sm:text-base"
        title="Download site code"
        aria-label={downloading ? "Downloading site code" : "Download site code"}
      >
        <FaDownload className="shrink-0" />
        <span className="hidden sm:inline">
          {downloading ? "Downloading…" : "Download site code"}
        </span>
      </button>
      {error ? (
        <p className="text-xs text-red-600 dark:text-red-400 max-w-[14rem] text-right" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}