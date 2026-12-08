export default function OnboardingStickyActions({
  onBack,
  backLabel = "Back",
  primaryLabel,
  primaryFormId,
  onPrimaryClick,
  primaryType = "button",
  primaryDataCy,
}) {
  if (!onBack && !primaryLabel) return null;

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-[60] border-t border-gray-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/90 pb-[env(safe-area-inset-bottom)]"
      data-testid="onboarding-sticky-actions"
    >
      <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center gap-4">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="px-6 py-2.5 text-gray-600 hover:text-gray-900 font-medium"
          >
            {backLabel}
          </button>
        ) : (
          <span />
        )}
        {primaryLabel ? (
          <button
            type={primaryType}
            form={primaryFormId}
            onClick={onPrimaryClick}
            data-cy={primaryDataCy}
            className="px-8 py-2.5 bg-blue-600 text-white rounded-md font-semibold shadow hover:bg-blue-700"
          >
            {primaryLabel}
          </button>
        ) : null}
      </div>
    </div>
  );
}