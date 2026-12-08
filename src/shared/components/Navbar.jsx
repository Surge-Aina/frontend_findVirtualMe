import { useState, useContext } from "react";
import AuthPanel from "@/features/auth/AuthPanel";
import SignUp from "@/features/auth/SignUp.jsx";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext.jsx";
import { Menu, X, User } from "lucide-react";
import FvMark from "./FvMark";
import AccountSwitcher from "./AccountSwitcher";
import BusinessAdminModeSwitch from "@/features/business-admin/BusinessAdminModeSwitch";
import { isBusinessAdminEnabled } from "@/shared/config/businessAdmin";

export default function Navbar() {
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  // const { contextLoggedIn, contextLogout } = useContext(AuthContext);
  const { logout, user } = useContext(AuthContext);

  const navigate = useNavigate();
  const navigateHome = () => {
    navigate("/");
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-white/40 dark:bg-neutral-950/70 border-b border-white/10 dark:border-neutral-700/80">
      <div className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <motion.div
            className="flex items-center space-x-2 cursor-pointer"
            whileHover={{ scale: 1.05 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
            onClick={navigateHome}
          >
            <FvMark />
            <span className="font-medium text-lg text-slate-800 dark:text-neutral-100 hidden sm:inline md:hidden xl:inline">FindVirtual.me</span>
          </motion.div>

          {/* Desktop links */}
          <div className="hidden md:flex items-center space-x-1 xl:space-x-8">
            <button
              className="relative transition-colors text-slate-800 dark:text-neutral-200 px-2 py-2 xl:px-4 rounded-xl overflow-hidden group"
              onClick={navigateHome}
            >
              <span className="relative z-10">Job Seekers</span>
              <span className="absolute inset-0 w-1/3 h-full bg-blue-200/40 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700"></span>
            </button>
            <button
              className="relative transition-colors text-slate-800 dark:text-neutral-200 px-2 py-2 xl:px-4 rounded-xl overflow-hidden group"
              onClick={() => navigate("/occupations")}
            >
              <span className="relative z-10">Creators</span>
              <span className="absolute inset-0 w-1/3 h-full bg-blue-200/40 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700"></span>
            </button>
            <button
              className="relative transition-colors text-slate-800 dark:text-neutral-200 px-2 py-2 xl:px-4 rounded-xl overflow-hidden group"
              onClick={() => navigate("/dashboard")}
            >
              <span className="relative z-10">Dashboard</span>
              <span className="absolute inset-0 w-1/3 h-full bg-blue-200/40 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700"></span>
            </button>
            <button
              className="relative transition-colors text-slate-800 dark:text-neutral-200 px-2 py-2 xl:px-4 rounded-xl overflow-hidden group"
              onClick={() => navigate("/solutions")}
            >
              <span className="relative z-10">Solutions</span>
              <span className="absolute inset-0 w-1/3 h-full bg-blue-200/40 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700"></span>
            </button>
            <button
              className="relative transition-colors text-slate-800 dark:text-neutral-200 px-2 py-2 xl:px-4 rounded-xl overflow-hidden group"
              onClick={() => navigate("/developers")}
            >
              <span className="relative z-10">Developers</span>
              <span className="absolute inset-0 w-1/3 h-full bg-blue-200/40 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700"></span>
            </button>
            {user && isBusinessAdminEnabled() && <BusinessAdminModeSwitch />}
            {user && <AccountSwitcher />}
            {user && user.role === "admin" && (
              <button
                className="relative transition-colors text-slate-800 dark:text-neutral-200 px-2 py-2 xl:px-4 rounded-xl overflow-hidden group"
                onClick={() => navigate("/admin-choice")}
              >
                <span className="relative z-10">Admin</span>
                <span className="absolute inset-0 w-1/3 h-full bg-blue-200/40 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700"></span>
              </button>
            )}
          </div>

          {/* Hamburger for mobile */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg focus:outline-none text-slate-800 dark:text-neutral-200"
              aria-label="Open menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

          {/* Auth buttons */}
          <div className="flex items-center space-x-3">
            {user ? (
              <>
                {/* Profile button */}
                <button
                  className="hidden md:inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-neutral-800 border border-gray-300 dark:border-neutral-600 rounded-lg text-slate-800 dark:text-neutral-100 hover:bg-gray-100 dark:hover:bg-neutral-700 transition shadow-sm"
                  onClick={() => navigate("/profile")}
                  aria-label="Profile"
                >
                  <User className="w-5 h-5" />
                  <span>Profile</span>
                </button>
                {/* Logout button */}
                <button
                  className="inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-neutral-800 border border-gray-300 dark:border-neutral-600 rounded-lg text-slate-800 dark:text-neutral-100 hover:bg-gray-100 dark:hover:bg-neutral-700 transition shadow-sm"
                  onClick={() => {
                    logout();
                    navigate("/");
                  }}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H7a2 2 0 01-2-2V7a2 2 0 012-2h4a2 2 0 012 2v1"
                    />
                  </svg>
                  <span>Logout</span>
                </button>
              </>
            ) : (
              <>
                <button
                  data-testid="open-auth-modal"
                  className="relative px-4 py-2 rounded-xl transition-colors text-slate-800 dark:text-neutral-200 overflow-hidden group border border-blue-300 dark:border-blue-700"
                  onClick={() => {
                    setShowAuth(true);
                    setAuthMode("login");
                  }}
                >
                  <span className="relative z-10">Log in / Sign up</span>
                  <span className="absolute inset-0 w-1/3 h-full bg-blue-200/40 transform -skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-700"></span>
                </button>
                {showAuth && (
                  <div
                    data-testid="backdrop"
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 dark:bg-black/60 min-h-screen"
                    style={{ backdropFilter: "blur(2px)" }}
                    onClick={() => setShowAuth(false)}
                  >
                    <div
                      className="relative max-w-md w-full mx-auto bg-gradient-to-br from-slate-100 to-slate-300 dark:from-neutral-800 dark:to-neutral-900 border border-slate-300 dark:border-neutral-600 rounded-2xl shadow-2xl px-4 py-8 sm:px-10 sm:py-12 z-10"
                      onClick={(e) => e.stopPropagation()}
                      data-testid="navbar-auth-modal"
                    >
                      <button
                        onClick={() => setShowAuth(false)}
                        className="absolute top-4 right-4 text-slate-700 dark:text-neutral-300 text-xl font-bold hover:text-slate-900 dark:hover:text-white z-20"
                        aria-label="Close"
                      >
                        ×
                      </button>
                      {authMode === "login" ? (
                        <>
                          <AuthPanel onClose={() => setShowAuth(false)} showOnboardingLink={false} />
                          <div className="mt-4 text-center relative z-20">
                            <button
                              type="button"
                              className="text-blue-600 dark:text-blue-400 font-semibold underline"
                              onClick={() => setAuthMode("signup")}
                            >
                              Don&apos;t have an account? Sign up
                            </button>
                          </div>
                        </>
                      ) : (
                        <>
                          <SignUp embedded onClose={() => setShowAuth(false)} />
                          <div className="mt-4 text-center">
                            <button
                              type="button"
                              className="text-blue-600 dark:text-blue-400 font-semibold underline"
                              onClick={() => setAuthMode("login")}
                            >
                              Already have an account? Log in
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Mobile menu dropdown */}
        <div
          className={`md:hidden absolute top-full left-0 w-full bg-white/95 dark:bg-neutral-900/95 shadow-lg border-t border-slate-200 dark:border-neutral-700 z-40 transform transition-all duration-300 ease-in-out ${
            mobileMenuOpen
              ? "opacity-100 translate-y-0 pointer-events-auto"
              : "opacity-0 -translate-y-4 pointer-events-none"
          }`}
        >
          <div className="flex flex-col items-center py-4 space-y-2">
            <button
              className="w-full text-left px-6 py-3 text-slate-800 dark:text-neutral-200 hover:bg-blue-100 dark:hover:bg-neutral-800 rounded-lg"
              onClick={() => {
                setMobileMenuOpen(false);
                navigateHome();
              }}
            >
              Job Seekers
            </button>
            <button
              className="w-full text-left px-6 py-3 text-slate-800 dark:text-neutral-200 hover:bg-blue-100 dark:hover:bg-neutral-800 rounded-lg"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/occupations");
              }}
            >
              Creators
            </button>
            <button
              className="w-full text-left px-6 py-3 text-slate-800 dark:text-neutral-200 hover:bg-blue-100 dark:hover:bg-neutral-800 rounded-lg"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/dashboard");
              }}
            >
              Dashboard
            </button>
            <button
              className="w-full text-left px-6 py-3 text-slate-800 dark:text-neutral-200 hover:bg-blue-100 dark:hover:bg-neutral-800 rounded-lg"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/solutions");
              }}
            >
              Solutions
            </button>
            <button
              className="w-full text-left px-6 py-3 text-slate-800 dark:text-neutral-200 hover:bg-blue-100 dark:hover:bg-neutral-800 rounded-lg"
              onClick={() => {
                setMobileMenuOpen(false);
                navigate("/developers");
              }}
            >
              Developers
            </button>
            {user && user.role === "admin" && (
              <button
                className="w-full text-left px-6 py-3 text-slate-800 dark:text-neutral-200 hover:bg-blue-100 dark:hover:bg-neutral-800 rounded-lg flex items-center"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate("/admin-choice");
                }}
              >
                Admin
              </button>
            )}
            {user && isBusinessAdminEnabled() && (
              <div
                className="w-full px-6 py-2 flex justify-center"
                data-testid="navbar-mobile-business-admin-mode"
              >
                <BusinessAdminModeSwitch />
              </div>
            )}
            {user && (
              <button
                className="w-full text-left px-6 py-3 text-slate-800 dark:text-neutral-200 hover:bg-blue-100 dark:hover:bg-neutral-800 rounded-lg flex items-center"
                onClick={() => {
                  setMobileMenuOpen(false);
                  navigate("/profile");
                }}
              >
                <User className="w-5 h-5 mr-2" />
                Profile
              </button>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
