import { useRef, useState, useId } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { Eye, EyeOff } from "lucide-react";
import { isPasswordRecoveryA11yEnabled } from "@/shared/config/passwordRecoveryA11y";

const shellLegacyClass = "w-full max-w-md bg-white rounded-2xl shadow border border-gray-200 p-8";
const shellA11yClass =
  "w-full max-w-md bg-white dark:bg-neutral-900 rounded-2xl shadow border border-gray-200 dark:border-neutral-700 p-8";

const inputLegacyClass = "w-full rounded-lg border border-gray-300 px-4 py-2 pr-10";
const inputA11yClass =
  "w-full rounded-lg border border-slate-200 dark:border-neutral-600 dark:bg-neutral-800 dark:text-neutral-100 dark:placeholder:text-neutral-500 px-4 py-2 pr-10 focus:outline-none focus:ring-2 focus:ring-blue-400";

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const apiUrl = import.meta.env.VITE_BACKEND_API;
  const a11yOn = isPasswordRecoveryA11yEnabled();
  const submitLockRef = useRef(false);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState({
    new: false,
    confirm: false,
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [succeeded, setSucceeded] = useState(false);
  const [showForgotLink, setShowForgotLink] = useState(false);

  const newPasswordId = useId();
  const confirmPasswordId = useId();
  const requirementsId = useId();
  const statusId = useId();

  const passwordChecks = {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /\d/.test(password),
    special: /[@$!%*?&]/.test(password),
  };

  const isValidPassword =
    passwordChecks.length &&
    passwordChecks.upper &&
    passwordChecks.lower &&
    passwordChecks.number &&
    passwordChecks.special;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (a11yOn && (submitLockRef.current || succeeded)) return;

    if (!password || !confirmPassword) {
      setMessage(a11yOn ? "All fields are required." : "All fields are required");
      return;
    }

    if (password !== confirmPassword) {
      setMessage(a11yOn ? "Passwords do not match." : "Passwords do not match");
      return;
    }

    if (!isValidPassword) {
      setMessage(
        a11yOn ? "Password does not meet the requirements below." : "Password does not meet requirements"
      );
      return;
    }

    try {
      if (a11yOn) submitLockRef.current = true;
      setLoading(true);
      setMessage("");
      setShowForgotLink(false);

      await axios.post(`${apiUrl}/api/auth/reset-password/${token}`, { password });

      if (a11yOn) {
        setSucceeded(true);
        setMessage("Password reset successful.");
        navigate("/login");
        return;
      }

      setMessage("Password reset successful! Redirecting...");
      setTimeout(() => {
        navigate("/");
      }, 2000);
    } catch (err) {
      if (a11yOn) {
        setMessage("This reset link is invalid or has expired.");
        setShowForgotLink(true);
      } else {
        setMessage(err.response?.data?.message || "Invalid or expired reset link");
      }
    } finally {
      setLoading(false);
      if (a11yOn) submitLockRef.current = false;
    }
  };

  const messageIsSuccess = !a11yOn && message.toLowerCase().includes("successful");

  if (!a11yOn) {
    return (
      <div className="min-h-[calc(100vh-80px)] flex items-center justify-center px-4 py-10">
        <div className={shellLegacyClass}>
          <h2 className="text-2xl font-semibold text-center mb-6">Reset Password</h2>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <input
                type={showPassword.new ? "text" : "password"}
                placeholder="New password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={inputLegacyClass}
              />

              <button
                type="button"
                onClick={() =>
                  setShowPassword((prev) => ({
                    ...prev,
                    new: !prev.new,
                  }))
                }
                className="absolute right-3 inset-y-0 flex items-center text-gray-500"
              >
                {showPassword.new ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <div className="relative">
              <input
                type={showPassword.confirm ? "text" : "password"}
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={inputLegacyClass}
              />

              <button
                type="button"
                onClick={() =>
                  setShowPassword((prev) => ({
                    ...prev,
                    confirm: !prev.confirm,
                  }))
                }
                className="absolute right-3 inset-y-0 flex items-center text-gray-500"
              >
                {showPassword.confirm ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <div className="space-y-1 text-sm">
              <PasswordRule valid={passwordChecks.length} label="At least 8 characters" />
              <PasswordRule valid={passwordChecks.upper} label="One uppercase letter" />
              <PasswordRule valid={passwordChecks.lower} label="One lowercase letter" />
              <PasswordRule valid={passwordChecks.number} label="One number" />
              <PasswordRule valid={passwordChecks.special} label="One special character" />
            </div>

            <button type="submit" disabled={loading} className="w-full bg-green-500 text-white py-2 rounded-lg">
              {loading ? "Resetting..." : "Reset Password"}
            </button>
          </form>

          {message && (
            <p className={`mt-4 text-center text-sm ${messageIsSuccess ? "text-green-600" : "text-red-500"}`}>
              {message}
            </p>
          )}
        </div>
      </div>
    );
  }

  const formDisabled = loading || succeeded;

  return (
    <main className="min-h-[calc(100vh-80px)] flex items-center justify-center px-4 py-10">
      <div className={shellA11yClass}>
        <h1 className="text-2xl font-semibold text-center mb-6 text-slate-800 dark:text-neutral-100">
          Reset password
        </h1>

        <form
          onSubmit={handleSubmit}
          className="space-y-4"
          noValidate
          aria-describedby={message ? statusId : requirementsId}
        >
          <div className="relative">
            <label htmlFor={newPasswordId} className="block text-sm font-medium text-slate-700 dark:text-neutral-300 mb-1">
              New password
            </label>
            <input
              id={newPasswordId}
              type={showPassword.new ? "text" : "password"}
              name="new-password"
              autoComplete="new-password"
              placeholder="New password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputA11yClass}
              aria-describedby={requirementsId}
              disabled={formDisabled}
            />

            <button
              type="button"
              onClick={() =>
                setShowPassword((prev) => ({
                  ...prev,
                  new: !prev.new,
                }))
              }
              className="absolute right-3 top-[calc(50%+0.75rem)] flex items-center text-gray-500 dark:text-neutral-400"
              aria-label={showPassword.new ? "Hide new password" : "Show new password"}
              aria-pressed={showPassword.new}
            >
              {showPassword.new ? <EyeOff size={18} aria-hidden /> : <Eye size={18} aria-hidden />}
            </button>
          </div>

          <div className="relative">
            <label
              htmlFor={confirmPasswordId}
              className="block text-sm font-medium text-slate-700 dark:text-neutral-300 mb-1"
            >
              Confirm password
            </label>
            <input
              id={confirmPasswordId}
              type={showPassword.confirm ? "text" : "password"}
              name="confirm-password"
              autoComplete="new-password"
              placeholder="Confirm password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={inputA11yClass}
              disabled={formDisabled}
            />

            <button
              type="button"
              onClick={() =>
                setShowPassword((prev) => ({
                  ...prev,
                  confirm: !prev.confirm,
                }))
              }
              className="absolute right-3 top-[calc(50%+0.75rem)] flex items-center text-gray-500 dark:text-neutral-400"
              aria-label={showPassword.confirm ? "Hide confirmation password" : "Show confirmation password"}
              aria-pressed={showPassword.confirm}
            >
              {showPassword.confirm ? <EyeOff size={18} aria-hidden /> : <Eye size={18} aria-hidden />}
            </button>
          </div>

          <ul id={requirementsId} className="space-y-1 text-sm list-none p-0 m-0">
            <PasswordRule a11y valid={passwordChecks.length} label="At least 8 characters" />
            <PasswordRule a11y valid={passwordChecks.upper} label="One uppercase letter" />
            <PasswordRule a11y valid={passwordChecks.lower} label="One lowercase letter" />
            <PasswordRule a11y valid={passwordChecks.number} label="One number" />
            <PasswordRule a11y valid={passwordChecks.special} label="One special character (@$!%*?&)" />
          </ul>

          <button
            type="submit"
            disabled={formDisabled}
            className="w-full bg-slate-800 dark:bg-slate-700 text-white py-2 rounded-lg hover:bg-slate-700 dark:hover:bg-slate-600 transition-colors disabled:opacity-60"
          >
            {loading ? "Resetting..." : "Reset password"}
          </button>
        </form>

        {message ? (
          <p
            id={statusId}
            role={succeeded ? "status" : "alert"}
            className={`mt-4 text-center text-sm ${
              succeeded ? "text-green-600 dark:text-green-400" : "text-red-600 dark:text-red-400"
            }`}
          >
            {message}
          </p>
        ) : null}

        {showForgotLink ? (
          <p className="mt-4 text-center text-sm">
            <Link to="/forgot-password" className="text-blue-600 dark:text-blue-400 font-medium hover:underline">
              Request a new reset link
            </Link>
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

function PasswordRule({ valid, label, a11y = false }) {
  const icon = valid ? "✔" : "•";
  const className = `flex items-center gap-2 ${
    valid ? "text-green-600" : a11y ? "text-gray-500 dark:text-neutral-400" : "text-gray-500"
  }`;

  if (a11y) {
    return (
      <li className={className}>
        <span aria-hidden>{icon}</span>
        <span>{label}</span>
        <span className="sr-only">{valid ? " met" : " not met"}</span>
      </li>
    );
  }

  return (
    <div className={className}>
      <span>{icon}</span>
      <span>{label}</span>
    </div>
  );
}