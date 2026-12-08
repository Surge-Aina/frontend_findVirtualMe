import { useState } from "react";
import { toast } from "react-toastify";

export default function InviteLinkPanel({ invite, emailSent }) {
  const [copied, setCopied] = useState(false);
  if (!invite?.inviteLink) return null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(invite.inviteLink);
      setCopied(true);
      toast.success("Invite link copied");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Could not copy link");
    }
  };

  return (
    <div className="rounded-lg border border-blue-200 dark:border-blue-900/50 bg-blue-50/80 dark:bg-blue-950/30 p-4 space-y-2 text-sm">
      <p className="font-medium text-slate-800 dark:text-neutral-100">Share this invite link</p>
      <p className="text-slate-600 dark:text-neutral-400">
        {emailSent
          ? "We emailed this link when SMTP is configured. It is single-use and expires in 7 days."
          : "Email was not sent (SMTP not configured). Copy the link and send it to your teammate."}
      </p>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          readOnly
          value={invite.inviteLink}
          className="flex-1 rounded-lg border border-slate-200 dark:border-neutral-600 bg-white dark:bg-neutral-900 px-3 py-2 text-xs font-mono"
          aria-label="Invite link"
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