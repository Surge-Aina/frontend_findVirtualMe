import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "@/shared/context/AuthContext";
import { logApiError } from "@/shared/api/safeLog";
import { consumePostLoginPath } from "@/shared/utils/safeReturnPath";
import GoogleLoginButton from "./GoogleLoginButton";

export default function AuthPanel({ onClose, showOnboardingLink = true }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const { login, logout, user } = useContext(AuthContext);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(form.email, form.password);
      if (onClose) onClose();
      navigate(consumePostLoginPath());
    } catch (err) {
      setError("Invalid Credentials");
      logApiError(err, "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
  <>
      <div className="flex items-center justify-center mb-6">
        <div className="w-10 h-10 bg-gradient-to-br from-slate-700 to-slate-900 rounded-lg flex items-center justify-center">
          <span className="text-white text-lg font-bold">FV</span>
        </div>
      </div>
      <h1 className="text-3xl font-bold text-slate-800 dark:text-neutral-100 mb-2 text-center">Welcome</h1>
      <p className="text-center text-slate-600 dark:text-neutral-400 mb-8">
        {user ? "Hello" : "Sign in to manage your portfolio"}
      </p>
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div className="relative">
          <label
            htmlFor="auth-panel-email"
            className={`absolute left-4 text-sm transition-all duration-300 ${
              focusedField === "email" || form.email
                ? "transform -translate-y-5 text-blue-600 dark:text-blue-400 text-xs"
                : "top-3 text-slate-500 dark:text-neutral-400"
            }`}
          >
            Email
          </label>
          <input
            id="auth-panel-email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            onFocus={() => setFocusedField("email")}
            onBlur={() => setFocusedField(null)}
            required
            className="w-full px-4 pt-5 pb-2 bg-slate-200 dark:bg-neutral-700/80 border-b-2 border-slate-400 dark:border-neutral-500 text-slate-800 dark:text-neutral-100 rounded-lg focus:outline-none focus:border-blue-600 dark:focus:border-blue-500 transition-colors"
            autoComplete="email"
          />
        </div>
        <div className="relative">
          <label
            htmlFor="auth-panel-password"
            className={`absolute left-4 text-sm transition-all duration-300 ${
              focusedField === "password" || form.password
                ? "transform -translate-y-5 text-blue-600 dark:text-blue-400 text-xs"
                : "top-3 text-slate-500 dark:text-neutral-400"
            }`}
          >
            Password
          </label>
          <input
            id="auth-panel-password"
            name="password"
            type="password"
            value={form.password}
            onChange={handleChange}
            onFocus={() => setFocusedField("password")}
            onBlur={() => setFocusedField(null)}
            required
            className="w-full px-4 pt-5 pb-2 bg-slate-200 dark:bg-neutral-700/80 border-b-2 border-slate-400 dark:border-neutral-500 text-slate-800 dark:text-neutral-100 rounded-lg focus:outline-none focus:border-blue-600 dark:focus:border-blue-500 transition-colors"
            autoComplete="current-password"
          />
        </div>
        <div className="text-right -mt-3">
          <button
            type="button"
            className="text-sm text-blue-600 dark:text-blue-400 hover:underline"
            onClick={() => {
              onClose?.();
              navigate("/forgot-password");
            }}
          >
            Forgot Password?
          </button>
        </div>
        {error && <div className="text-red-500 dark:text-red-400 text-sm text-center py-1">{error}</div>}
        <button
          type="submit"
          className="relative w-full px-6 py-4 bg-gradient-to-r from-slate-700 to-slate-900 text-white rounded-xl font-semibold hover:from-slate-600 hover:to-slate-800 transition-all duration-300 shadow-lg shadow-blue-900/30 overflow-hidden group"
          disabled={loading}
        >
          <span className="relative z-10">{loading ? "Processing..." : "Sign In"}</span>
        </button>
        <GoogleLoginButton onClose={() => onClose?.()} />
        {user && (
          <button
            type="button"
            onClick={() => {
              logout();
              setForm({ email: "", password: "" });
              navigate("/");
            }}
            className="w-full px-6 py-3 bg-transparent border border-slate-600 dark:border-neutral-500 text-slate-700 dark:text-neutral-200 rounded-xl font-semibold"
          >
            Sign Out
          </button>
        )}
        {showOnboardingLink && !user ? (
          <button
            type="button"
            className="w-full px-6 py-3 mt-2 bg-slate-200 dark:bg-neutral-700 border border-slate-600 dark:border-neutral-500 text-slate-700 dark:text-neutral-200 rounded-xl font-semibold"
            onClick={() => {
              onClose?.();
              navigate("/onboarding");
            }}
          >
            Sign Up
          </button>
        ) : null}
      </form>
    </>
  );
}