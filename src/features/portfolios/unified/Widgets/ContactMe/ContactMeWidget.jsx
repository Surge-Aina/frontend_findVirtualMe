import { createPortal } from "react-dom";
import { useId, useRef } from "react";
import ContactMeForm from "./ContactMeForm";
import { FaEnvelope as ContactIcon } from "react-icons/fa";
import { toast } from "react-toastify";
import { isPortfolioWidgetsA11yEnabled } from "@/shared/config/portfolioWidgetsA11y";
import { useAccessibleDialog } from "../../blocks/useAccessibleDialog";

function ContactMeDialog({
  portfolioId,
  portfolioType,
  ownerEmail,
  ownerName,
  onClose,
}) {
  const widgetsA11y = isPortfolioWidgetsA11yEnabled();
  const dialogRef = useRef(null);
  const titleId = useId();

  useAccessibleDialog({
    isOpen: widgetsA11y,
    onClose,
    dialogRef,
  });

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        ref={widgetsA11y ? dialogRef : undefined}
        role={widgetsA11y ? "dialog" : undefined}
        aria-modal={widgetsA11y ? "true" : undefined}
        aria-labelledby={widgetsA11y ? titleId : undefined}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto p-6"
      >
        {widgetsA11y && (
          <div className="flex justify-end mb-2">
            <button
              type="button"
              className="text-sm text-gray-600 hover:text-gray-900"
              onClick={onClose}
            >
              Close
            </button>
          </div>
        )}
        <ContactMeForm
          onSuccess={() => {
            onClose();
            toast("Message Sent!");
          }}
          portfolioId={portfolioId}
          portfolioType={portfolioType}
          ownerEmail={ownerEmail}
          ownerName={ownerName}
          onClose={onClose}
          titleId={widgetsA11y ? titleId : undefined}
        />
      </div>
    </div>
  );
}

export default function ContactMeWidget({
  portfolioId,
  portfolioType,
  ownerEmail,
  ownerName,
  selectedForm,
  setSelectedForm,
}) {
  if (!ownerEmail || !ownerName) {
    return null;
  }

  const open = selectedForm === "contact";
  const widgetsA11y = isPortfolioWidgetsA11yEnabled();

  const legacyModal = !widgetsA11y && open && (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/40 p-4"
      onClick={() => setSelectedForm(null)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-xl shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto p-6"
      >
        <ContactMeForm
          onSuccess={() => {
            setSelectedForm(null);
            toast("Message Sent!");
          }}
          portfolioId={portfolioId}
          portfolioType={portfolioType}
          ownerEmail={ownerEmail}
          ownerName={ownerName}
          onClose={() => setSelectedForm(null)}
        />
      </div>
    </div>
  );

  return (
    <>
      <button
        className="flex items-center gap-2 px-4 py-2 w-fit bg-white text-blue-600 rounded-md shadow hover:bg-blue-600 hover:text-white transition-colors cursor-pointer"
        onClick={() => setSelectedForm("contact")}
      >
        <ContactIcon className="w-4 h-4" />
        <span className="text-sm font-medium">Contact Me</span>
      </button>

      {widgetsA11y && open &&
        createPortal(
          <ContactMeDialog
            portfolioId={portfolioId}
            portfolioType={portfolioType}
            ownerEmail={ownerEmail}
            ownerName={ownerName}
            onClose={() => setSelectedForm(null)}
          />,
          document.body
        )}
      {!widgetsA11y && open && createPortal(legacyModal, document.body)}
    </>
  );
}