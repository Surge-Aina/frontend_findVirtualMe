import { useState, useContext, useId, useRef } from "react";
import { AuthContext } from "@/shared/context/AuthContext.jsx";
import { toast } from "react-toastify";
import axios from "axios";
import { logApiError } from "@/shared/api/safeLog";
import { useNavigate } from "react-router-dom";
import MaintenanceNotice from "@/shared/components/MaintenanceNotice";
import { useMaintenance } from "@/shared/maintenance/MaintenanceProvider";
import { isOnboardingSignupTemplatesA11yEnabled } from "@/shared/config/onboardingSignupTemplatesA11y";
import { friendlySignupError } from "@/features/auth/signupErrors";
import {
  destinationAfterSignup,
  readReturnToFromWindowSearch,
} from "@/shared/utils/authReturnContinuity";

export default function SignUp({ embedded = false, onClose }) {
  const apiUrl = import.meta.env.VITE_BACKEND_API;
  const [form, setForm] = useState({ name: "", email: "", password: "", username: "" });
  const [success, setSuccess] = useState(false);
  const { contextLogin } = useContext(AuthContext);

  const navigate = useNavigate();
  const { active: maintenanceActive } = useMaintenance();
  const a11yOn = isOnboardingSignupTemplatesA11yEnabled();
  const [submitError, setSubmitError] = useState("");
  const [pending, setPending] = useState(false);
  const submitGuardRef = useRef(false);

  const nameId = useId();
  const usernameId = useId();
  const emailId = useId();
  const passwordId = useId();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (a11yOn && submitError) setSubmitError("");
  };

  const handleSignUp = async (e) => {
    e.preventDefault();

    if (maintenanceActive) return;

    if (!form.name || !form.email || !form.password || !form.username) {
      toast.error("Please fill in all fields");
      if (a11yOn) setSubmitError("Please fill in all fields.");
      return;
    }

    if (a11yOn) {
      if (submitGuardRef.current) return;
      submitGuardRef.current = true;
      setPending(true);
      setSubmitError("");
    }

    try {
      const res = await axios.post(`${apiUrl}/api/auth/signup`, form);
      const { token, email } = res.data;

      // Save token & email to local storage
      localStorage.setItem("token", token);
      localStorage.setItem("email", email);
      contextLogin(); // update logged in context

      setSuccess(true);
      toast.success("Sign up successful!");
      if (onClose) onClose();
      navigate(
        destinationAfterSignup({
          returnTo: embedded ? null : readReturnToFromWindowSearch(),
          embedded,
        })
      );
    } catch (err) {
      logApiError(err, "Sign up failed");
      if (a11yOn) {
        const message = friendlySignupError(err, { maintenanceActive });
        setSubmitError(message);
        toast.error(message);
      } else {
        toast.error("Sign up failed");
      }
    } finally {
      if (a11yOn) {
        submitGuardRef.current = false;
        setPending(false);
      }
    }
  };

  const shellClass =
    embedded
      ? "w-full"
      : "max-w-md mx-auto mt-20 p-6 bg-white dark:bg-neutral-900 rounded-xl shadow-md border border-transparent dark:border-neutral-700";

  const inputClass =
    "w-full px-4 py-2 border border-slate-200 dark:border-neutral-600 dark:bg-neutral-800 dark:text-neutral-100 dark:placeholder:text-neutral-500 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400";

  if (!a11yOn) {
    return (
      <div className={shellClass}>
        <h2 className="text-2xl font-semibold mb-4 text-center text-slate-800 dark:text-neutral-100">Sign Up</h2>
        <MaintenanceNotice />
        <form className="space-y-4" onSubmit={handleSignUp}>
          <input
            type="text"
            name="name"
            placeholder="Name"
            value={form.name}
            onChange={handleChange}
            className={inputClass}
          />
          <input
            type="text"
            name="username"
            placeholder="Username"
            value={form.username}
            onChange={handleChange}
            className={inputClass}
          />
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            className={inputClass}
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            className={inputClass}
          />
          <button
            type="submit"
            disabled={maintenanceActive}
            className="w-full bg-slate-800 dark:bg-slate-700 text-white px-4 py-2 rounded-lg hover:bg-slate-700 dark:hover:bg-slate-600 transition-colors disabled:opacity-60"
          >
            Sign Up
          </button>
        </form>
        {success && (
          <div className="mt-6 text-center text-blue-600 dark:text-blue-400 font-semibold">
            <svg className="w-6 h-6 mx-auto mb-2 text-blue-500 dark:text-blue-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            Sign up successful! You can close this window.
          </div>
        )}
      </div>
    );
  }

  return (
    <div className={shellClass}>
      <h2 className="text-2xl font-semibold mb-4 text-center text-slate-800 dark:text-neutral-100">Sign Up</h2>
      <MaintenanceNotice />
      <form className="space-y-4" onSubmit={handleSignUp} noValidate>
        <div>
          <label htmlFor={nameId} className="block text-sm font-medium text-slate-700 dark:text-neutral-300 mb-1">
            Name
          </label>
          <input
            id={nameId}
            type="text"
            name="name"
            autoComplete="name"
            placeholder="Name"
            value={form.name}
            onChange={handleChange}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={usernameId} className="block text-sm font-medium text-slate-700 dark:text-neutral-300 mb-1">
            Username
          </label>
          <input
            id={usernameId}
            type="text"
            name="username"
            autoComplete="username"
            placeholder="Username"
            value={form.username}
            onChange={handleChange}
            className={inputClass}
          />
        </div>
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
            value={form.email}
            onChange={handleChange}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor={passwordId} className="block text-sm font-medium text-slate-700 dark:text-neutral-300 mb-1">
            Password
          </label>
          <input
            id={passwordId}
            type="password"
            name="password"
            autoComplete="new-password"
            placeholder="Password"
            value={form.password}
            onChange={handleChange}
            className={inputClass}
          />
        </div>
        {submitError ? (
          <p role="alert" className="text-sm text-red-600 dark:text-red-400">
            {submitError}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={pending || maintenanceActive}
          className="w-full bg-slate-800 dark:bg-slate-700 text-white px-4 py-2 rounded-lg hover:bg-slate-700 dark:hover:bg-slate-600 transition-colors disabled:opacity-60"
        >
          {pending ? "Creating account..." : "Sign Up"}
        </button>
      </form>
      {success && (
        <div
          role="status"
          className="mt-6 text-center text-blue-600 dark:text-blue-400 font-semibold"
        >
          <svg className="w-6 h-6 mx-auto mb-2 text-blue-500 dark:text-blue-400" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
          Sign up successful! You can close this window.
        </div>
      )}
    </div>
  );
}