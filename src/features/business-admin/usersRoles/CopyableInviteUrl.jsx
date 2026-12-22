import { useState } from "react";
import { toast } from "react-toastify";

export default function CopyableInviteUrl({ acceptUrl, headline = "Invite link" }) {
  const [copied, setCopied] = useState(false);
  if (!acceptUrl) return null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(acceptUrl);
      setCopied(true);
      toast.success("Invite link copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy link");
    }
  };

  return (
    <div className="rounded-lg border border-blue-200 dark:border-blue-900/50 bg-blue-50/80 dark:bg-blue-950/30 p-4 space-y-2 text-sm">
      <p className="font-medium text-slate-800 dark:text-neutral-100">{headline}</p>
      <p className="text-slate-600 dark:text-neutral-400">
        Copy this link now and share it yourself. Nothing is emailed or texted automatically.
      </p>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          readOnly
          value={acceptUrl}
          className="flex-1 rounded-lg border border-slate-200 dark:border-neutral-600 bg-white dark:bg-neutral-900 px-3 py-2 text-xs font-mono"
          aria-label="Invite accept URL"
        />
        <button
          type="button"
          onClick={copy}
          className="rounded-lg bg-blue-600 text-white px-4 py-2 text-sm font-medium hover:bg-blue-700 shrink-0"
        >
          {copied ? "Copied" : "Copy link"}
        </button>
      </div>
    </div>
  );
}