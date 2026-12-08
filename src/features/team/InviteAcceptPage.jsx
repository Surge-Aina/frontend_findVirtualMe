import { useContext, useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { AuthContext } from "@/shared/context/AuthContext";
import { AccountContext } from "@/shared/context/AccountContext";
import { accountsApi } from "@/shared/api/accountsApi";
import { logApiError } from "@/shared/api/safeLog";
import {
  findNewAccountId,
  hasAccountMembership,
  listAccountIds,
  resolveJoinedWorkspaceLabel,
} from "./inviteAcceptFlow";

export default function InviteAcceptPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { token, user, loading: authLoading } = useContext(AuthContext);
  const { refreshAccounts } = useContext(AccountContext);
  const [status, setStatus] = useState("idle");
  const inviteToken = searchParams.get("token") || "";
  const acceptInFlightRef = useRef(null);

  useEffect(() => {
    if (!inviteToken) {
      setStatus("missing");
      return;
    }
    if (authLoading) return;
    if (!token) {
      const returnTo = `/invite/accept?token=${encodeURIComponent(inviteToken)}`;
      navigate(`/login?returnTo=${encodeURIComponent(returnTo)}`, { replace: true });
      return;
    }
    if (!user) return;

    if (acceptInFlightRef.current) {
      acceptInFlightRef.current
        .then((outcome) => {
          if (outcome?.ok) {
            setStatus("success");
            navigate("/dashboard", { replace: true });
          }
        })
        .catch(() => {});
      return;
    }

    let cancelled = false;

    const runAccept = async () => {
      setStatus("accepting");
      let accountsSnapshotFailed = false;
      const accountIdsBefore = await listAccountIds().catch(() => {
        accountsSnapshotFailed = true;
        return [];
      });

      try {
        const res = await accountsApi.acceptInvite(inviteToken);
        const accountId = res.data?.accountId ? String(res.data.accountId) : null;
        await refreshAccounts();
        if (cancelled) return { ok: false };
        if (accountId) {
          const accountIdsAfter = await listAccountIds().catch(() => []);
          if (!hasAccountMembership(accountIdsAfter, accountId)) {
            return { ok: false, message: "Could not verify workspace membership" };
          }
        }
        let joinedLabel = res.data?.accountName || "the workspace";
        try {
          joinedLabel = (await resolveJoinedWorkspaceLabel(accountId, user)) || joinedLabel;
        } catch (labelError) {
          logApiError(labelError, "Resolve workspace label after invite failed");
        }
        toast.success(`You joined ${joinedLabel}`);
        return { ok: true };
      } catch (error) {
        logApiError(error, "Accept invite failed");
        if (cancelled) return { ok: false };
        const message = error.response?.data?.error || "";
        const responseAccountId = error.response?.data?.accountId
          ? String(error.response.data.accountId)
          : null;

        if (message.toLowerCase().includes("not valid")) {
          if (accountsSnapshotFailed) {
            return { ok: false, message: message || "Could not accept invitation" };
          }
          await refreshAccounts();
          const accountIdsAfter = await listAccountIds().catch(() => []);
          if (
            responseAccountId &&
            hasAccountMembership(accountIdsAfter, responseAccountId)
          ) {
            return { ok: true };
          }
          const joined = findNewAccountId(accountIdsBefore, accountIdsAfter);
          if (joined.length === 1) {
            return { ok: true };
          }
          return { ok: false, message: message || "Could not accept invitation" };
        }

        return { ok: false, message: message || "Could not accept invitation" };
      }
    };

    acceptInFlightRef.current = runAccept()
      .then((outcome) => {
        if (cancelled) return outcome;
        if (outcome?.ok) {
          setStatus("success");
          navigate("/dashboard", { replace: true });
        } else {
          setStatus("error");
          if (outcome?.message) toast.error(outcome.message);
        }
        return outcome;
      })
      .finally(() => {
        acceptInFlightRef.current = null;
      });

    return () => {
      cancelled = true;
    };
  }, [authLoading, inviteToken, navigate, refreshAccounts, token, user]);

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-neutral-950 pt-24 px-4">
      <div className="max-w-lg mx-auto bg-white dark:bg-neutral-900 rounded-2xl shadow-md p-8 border border-slate-200 dark:border-neutral-700 text-center">
        <h1 className="text-xl font-semibold text-slate-800 dark:text-neutral-100 mb-3">
          Workspace invitation
        </h1>
        {status === "missing" && (
          <p className="text-sm text-slate-600 dark:text-neutral-400">
            This link is missing an invite token. Ask your workspace admin for a new link.
          </p>
        )}
        {status === "accepting" && (
          <p className="text-sm text-slate-600 dark:text-neutral-400">Accepting invitation…</p>
        )}
        {status === "error" && (
          <>
            <p className="text-sm text-slate-600 dark:text-neutral-400 mb-4">
              The invite may have expired, already been used, or belong to a different email address.
            </p>
            <Link to="/dashboard" className="text-blue-600 dark:text-blue-400 text-sm font-medium hover:underline">
              Back to dashboard
            </Link>
          </>
        )}
      </div>
    </main>
  );
}