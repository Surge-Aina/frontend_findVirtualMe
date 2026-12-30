import { useRef, useState, useId } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { logApiError } from "@/shared/api/safeLog";
import { isPasswordRecoveryA11yEnabled } from "@/shared/config/passwordRecoveryA11y";

const mainShellClass = "max-w-md w-full p-6 border rounded-xl shadow bg-white";

const inputClass =
  "w-full px-4 py-2 border border-slate-200 dark:border-neutral-600 dark:bg-neutral-800 dark:text-neutral-100 dark:placeholder:text-neutral-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400";

function hasValidEmailShape(email) {
  const trimmed = email.trim();
  const at = trimmed.indexOf("@");
  if (at <= 0) return false;
  const local = trimmed.slice(0, at);
  const domain = trimmed.slice(at + 1);
  if (!local || !domain || domain.includes("@")) return false;
  return true;
}

export default function ForgotPassword() {
  const apiUrl = import.meta.env.VITE_BACKEND_API;
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const a11yOn = isPasswordRecoveryA11yEnabled();
  const submitLockRef = useRef(false);
  const [feedback, setFeedback] = useState({ kind: null, text: "" });
  const emailId = useId();
  const statusId = useId();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (a11yOn) {
      if (submitLockRef.current) return;
      const trimmed = email.trim();
      if (!trimmed || !hasValidEmailShape(trimmed)) {
        setFeedback({ kind: "error", text: "Enter a valid email address." });
        return;
      }
    } else if (!email) {
      setMessage("Please enter your email");
      return;
    }

    try {
      if (a11yOn) submitLockRef.current = true;
      setLoading(true);
      if (a11yOn) {
        setFeedback({ kind: null, text: "" });
      } else {
        setMessage("");
      }

      const payloadEmail = a11yOn ? email.trim().toLowerCase() : email;
      const res = await axios.post(`${apiUrl}/api/auth/forgot-password`, { email: payloadEmail });
      if (a11yOn) {
        const serverMessage = res.data?.message || "Reset link sent successfully";
        const isSuccess = res.data?.success !== false;
        setFeedback({
          kind: isSuccess ? "success" : "error",
          text: serverMessage,
        });
      } else {
        setMessage(res.data?.message || "Reset link sent successfully");
      }
    } catch (err) {
      logApiError(err, "Forgot password failed");
      if (a11yOn) {
        setFeedback({ kind: "error", text: "Something went wrong. Please try again." });
      } else {
        setMessage("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
      if (a11yOn) submitLockRef.current = false;
    }
  };

  if (!a11yOn) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-10">
        <div className={mainShellClass}>
          <h2 className="text-2xl font-semibold mb-4 text-center">Forgot Password</h2>

          <p className="text-sm text-gray-600 text-center mb-4">Enter your email and we’ll send you a reset link.</p>

          <form onSubmit={handleSubmit}>
            <input
              type="email"
              placeholder="Enter your email"
              className="w-full border px-3 py-2 rounded mb-3"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <button type="submit" className="w-full bg-blue-500 text-white py-2 rounded" disabled={loading}>
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
          </form>

          {message && <p className="mt-4 text-sm text-center text-gray-600">{message}</p>}
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="max-w-md w-full p-6 border rounded-xl shadow bg-white dark:bg-neutral-900 border-gray-200 dark:border-neutral-700">
        <h1 className="text-2xl font-semibold mb-4 text-center text-slate-800 dark:text-neutral-100">
          Forgot password
        </h1>

        <p className="text-sm text-slate-600 dark:text-neutral-400 text-center mb-4">
          Enter your email and we’ll send you a reset link if an account exists.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate aria-describedby={feedback.text ? statusId : undefined}>
          <div>
            <label htmlFor={emailId} className="block text-sm font-medium text-slate-700 dark:text-neutral-300 mb-1">
              Email
            </label>
            <input
              id={emailId}
              type="email"
              name="email"
              autoComplete="email"
              placeholder="Email"
              className={inputClass}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-slate-800 dark:bg-slate-700 text-white px-4 py-2 rounded-lg hover:bg-slate-700 dark:hover:bg-slate-600 transition-colors disabled:opacity-60"
          >
            {loading ? "Sending..." : "Send reset link"}
          </button>
        </form>

        {feedback.text ? (
          <p
            id={statusId}
            role={feedback.kind === "error" ? "alert" : "status"}
            className={`mt-4 text-sm text-center ${
              feedback.kind === "error" ? "text-red-600 dark:text-red-400" : "text-slate-600 dark:text-neutral-400"
            }`}
          >
            {feedback.text}
          </p>
        ) : null}

        <p className="mt-6 text-center text-sm text-slate-600 dark:text-neutral-400">
          <Link to="/login" className="text-blue-600 dark:text-blue-400 font-medium hover:underline">
            Back to sign in
          </Link>
        </p>
      </div>
    </main>
  );
}