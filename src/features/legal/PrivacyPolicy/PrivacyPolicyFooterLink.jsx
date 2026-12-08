import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { createPortal } from "react-dom";
import { usePortfolio } from "@/shared/context/PortfolioContext";
import { portfolioTypeToModel } from "@/shared/utils/portfolioTypeToModel";
import PlatformPrivacyPolicyEmbed from "@/shared/legal/PlatformPrivacyPolicyEmbed";
import {
  PLATFORM_LEGAL_HOSTING_NOTICE,
  PLATFORM_PRIVACY_MODAL_TITLE,
} from "@/shared/legal/platformLegalContent";
import { logApiError } from "@/shared/api/safeLog";
import { isCustomPrivacyPayload } from "../portfolioLegalResponse";

export default function PrivacyPolicyFooterLink({
  className = "hover:text-white transition-colors",
  label = "Privacy Policy",
}) {
  const { portfolioId, portfolioType } = usePortfolio();
  const [policy, setPolicy] = useState(null);
  const [open, setOpen] = useState(false);
  const [userPolicyError, setUserPolicyError] = useState("");
  const [loadingUserPolicy, setLoadingUserPolicy] = useState(false);

  const modelType = useMemo(
    () => (portfolioType ? portfolioTypeToModel[portfolioType] : null),
    [portfolioType],
  );

  const customPolicy = isCustomPrivacyPayload(policy);

  useEffect(() => {
    setUserPolicyError("");
    if (!portfolioId || !modelType) {
      setPolicy(null);
      return;
    }

    const fetchPolicy = async () => {
      setLoadingUserPolicy(true);
      try {
        const backendUrl =
          import.meta.env.VITE_BACKEND_API || "http://localhost:5000";
        const res = await axios.get(
          `${backendUrl}/api/legal/privacy-policy/public/byPortfolio`,
          { params: { portfolioId, type: modelType } },
        );
        setPolicy(res.data || { source: "platform" });
      } catch (err) {
        logApiError(err, "Failed to load privacy policy");
        setPolicy({ source: "platform" });
        setUserPolicyError(
          "Could not load policy settings; showing FindVirtual.me platform policy.",
        );
      } finally {
        setLoadingUserPolicy(false);
      }
    };

    fetchPolicy();
  }, [portfolioId, modelType]);

  const modal = open ? (
    <>
      <div
        className="fixed inset-0 bg-black/50 z-[9998]"
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />
      <div
        className="fixed inset-0 z-[9999] flex items-start justify-center p-4 md:p-8 overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="privacy-modal-title"
      >
        <div className="w-full max-w-3xl my-8 bg-white rounded-2xl shadow-2xl border border-gray-200 flex flex-col max-h-[85vh]">
          <div className="flex items-center justify-between px-5 py-4 border-b border-gray-200">
            <div>
              <h2
                id="privacy-modal-title"
                className="text-base font-semibold text-gray-900"
              >
                {customPolicy ? "Privacy Policy" : PLATFORM_PRIVACY_MODAL_TITLE}
              </h2>
              {!customPolicy && (
                <p className="text-xs text-gray-500 mt-1">{PLATFORM_LEGAL_HOSTING_NOTICE}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-gray-500 hover:text-gray-700 text-sm px-2 py-1 rounded-md hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
              aria-label="Close privacy policy"
            >
              Close
            </button>
          </div>
          <div className="px-5 py-4 overflow-y-auto text-sm leading-relaxed text-gray-800 space-y-6">
            {customPolicy ? (
              <section>
                <h3 className="text-sm font-semibold text-gray-900 mb-2">
                  {policy.name || "Privacy Policy"}
                </h3>
                <div className="whitespace-pre-wrap">{policy.privacyPolicyText}</div>
              </section>
            ) : (
              <section>
                <PlatformPrivacyPolicyEmbed minHeight="min-h-[50vh]" />
              </section>
            )}

            {loadingUserPolicy && portfolioId && modelType && (
              <p className="text-xs text-gray-500">Loading policy…</p>
            )}

            {userPolicyError && (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                {userPolicyError}
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  ) : null;

  return (
    <>
      <button
        type="button"
        className={className}
        onClick={() => setOpen(true)}
      >
        {label}
      </button>

      {open ? createPortal(modal, document.body) : null}
    </>
  );
}