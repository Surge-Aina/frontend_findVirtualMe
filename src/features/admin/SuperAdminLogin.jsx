import { useContext, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { AuthContext } from "@/shared/context/AuthContext.jsx";
import { superAdminApi } from "@/shared/api/accountsApi";
import { isAccountTeamsEnabled } from "@/shared/config/accountTeams";
import { logApiError } from "@/shared/api/safeLog";

function SuperAdminLoginForm() {
  const { setUserAfterLogin } = useContext(AuthContext);
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    if (!form.email.trim() || !form.password) {
      setError("Email and password are required.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await superAdminApi.login(form.email.trim(), form.password);
      const userId = res.data?.user?.id;
      setUserAfterLogin({
        token: res.data.token,
        user: {
          id: userId,
          _id: userId,
          role: res.data.user?.role || "super_admin",
          email: form.email.trim(),
        },
        portfolioIds: [],
      });
      navigate("/dashboard");
    } catch (err) {
      logApiError(err, "Super admin login failed");
      setError("Sign-in failed. Check your credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20 p-6 bg-white dark:bg-neutral-900 rounded-xl shadow-md border border-transparent dark:border-neutral-700">
      <h2 className="text-2xl font-semibold mb-2 text-center text-slate-800 dark:text-neutral-100">
        Operator sign-in
      </h2>
      <p className="text-sm text-center text-slate-600 dark:text-neutral-400 mb-4">
        Restricted access for platform operators.
      </p>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="super-admin-email">
            Email
          </label>
          <input
            id="super-admin-email"
            type="email"
            autoComplete="username"
            className="w-full border rounded-lg px-3 py-2 dark:bg-neutral-800 dark:border-neutral-600"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="super-admin-password">
            Password
          </label>
          <input
            id="super-admin-password"
            type="password"
            autoComplete="current-password"
            className="w-full border rounded-lg px-3 py-2 dark:bg-neutral-800 dark:border-neutral-600"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </div>
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <button
          type="submit"
          disabled={submitting}
          className="w-full py-2 rounded-lg bg-slate-900 text-white disabled:opacity-50"
        >
          {submitting ? "Signing in…" : "Sign in"}
        </button>
      </form>
    </div>
  );
}

export default function SuperAdminLogin() {
  if (!isAccountTeamsEnabled()) {
    return <Navigate to="/" replace />;
  }
  return <SuperAdminLoginForm />;
}