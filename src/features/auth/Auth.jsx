import AuthPanel from "./AuthPanel";

const Auth = ({ onClose }) => (
  <div
    data-testid="backdrop"
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 dark:bg-black/60 min-h-screen"
    style={{ backdropFilter: "blur(2px)" }}
    onClick={onClose}
  >
    <div
      className="relative max-w-md mx-4 sm:mx-auto bg-gradient-to-br from-slate-100 to-slate-300 dark:from-neutral-800 dark:to-neutral-900 border border-slate-300 dark:border-neutral-600 rounded-2xl shadow-2xl px-14 py-8 sm:px-10 sm:py-12 z-10"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        onClick={onClose}
        className="absolute top-4 right-4 text-slate-700 dark:text-neutral-300 text-xl font-bold hover:text-slate-900 dark:hover:text-white"
        aria-label="Close"
      >
        ×
      </button>
      <AuthPanel onClose={onClose} />
    </div>
  </div>
);

export default Auth;