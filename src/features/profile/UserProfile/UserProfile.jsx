import {
  User,
  Edit2,
  ChevronRight,
  Bell,
  Shield,
  CreditCard,
  HelpCircle,
  Settings,
  PanelsTopLeft,
  Plug,
  KeyRound,
  Webhook,
  Blocks,
} from "lucide-react";
import React, { useState, useEffect, useContext, useRef } from "react";
import { toast } from "react-toastify";
import ManageBillingComponent from "./ManageBillingComponent";
import { AuthContext } from "@/shared/context/AuthContext";
import axiosAuth from "@/shared/api/axiosAuth";
import { logApiError } from "@/shared/api/safeLog";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { portfolioApi } from "@/shared/api/portfolioApi";
import { isByodAttachUiEnabled } from "@/shared/config/byodAttachUi";
import {
  attachmentErrorMessage,
  byodCustomDomainErrorMessage,
  mergeAttachPortfolioOptions,
  normalizeByodHostnameInput,
  portfolioAttachOptionLabel,
  validateByodHostname,
} from "@/features/profile/domains/byodAttach";
import DomainLookup from "./DomainLookup";
import {
  DomainStoredStatusBadge,
  DomainVerifyStatus,
  interpretDomainVerifyResult,
} from "@/features/profile/domains/customDomainUi";
import { isDomainManagementRecoveryEnabled } from "@/shared/config/domainManagementRecovery";
import {
  CustomDomainDnsGuidance,
  domainNeedsDnsGuidance,
  guidanceForDomain,
  hasDnsSetupPanelContent,
  listShowsVercelStaticBlock,
  normalizeDomainHintKey,
  persistDomainDnsHint,
  readDomainDnsHints,
  VercelDnsConfigurationInstructions,
  isApexDomain,
  shouldShowVercelStaticInstructions,
} from "@/features/profile/domains/domainDnsGuidance";
import QRWidgetSettings from "./QRWidgetSettings";
import PrivacyPolicy from "./PrivacyPolicy";
import TermsOfService from "./TermsOfService";
import PortfolioBranding from "./PortfolioBranding";
import AppThemeSegmentedToggle from "@/features/portfolios/unified/AppThemeSegmentedToggle";
import { Eye, EyeOff } from "lucide-react";

const LEGACY_LEGAL_TABS = new Set(["Privacy Policy", "Terms of Service"]);

export default function UserProfile() {
  const apiUrl = import.meta.env.VITE_BACKEND_API || "http://localhost:5000";
  const [profile, setProfile] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [editData, setEditData] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [portfolioVisible, setPortfolioVisible] = useState(true);
  const { user, setUser, token } = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const [passwordLoading, setPasswordLoading] = useState(false);

  // Get tab from URL or default to "Profile Information" (map legacy legal tabs to one)
  const [currentTab, setCurrentTab] = useState(() => {
    const t = searchParams.get("tab");
    if (LEGACY_LEGAL_TABS.has(t)) return "Privacy & Terms";
    return t || "Profile Information";
  });

  // Rewrite legacy ?tab= values to the combined legal tab
  useEffect(() => {
    const t = searchParams.get("tab");
    if (LEGACY_LEGAL_TABS.has(t)) {
      setCurrentTab("Privacy & Terms");
      setSearchParams({ tab: "Privacy & Terms" }, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  // Update URL when tab changes
  const handleTabChange = (newTab) => {
    setCurrentTab(newTab);
    setSearchParams({ tab: newTab });
  };

  useEffect(() => {
    if (!token) {
      navigate("/");
      return;
    }
    // Logged in but user still loading
    if (!user) return;

    setProfile(user);
    setEditData(user);
    setLoading(false);
  }, [user, token]);

  const passwordRegex = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;

  const handlePasswordChange = async () => {
    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      toast.error("All fields are required");
      return;
    }

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    // validation for new password strength
    if (!passwordRegex.test(passwordForm.newPassword)) {
      toast.error(
        "Password must be at least 8 characters and include uppercase, lowercase, number, and special character",
      );
      return;
    }

    try {
      setPasswordLoading(true);

      await axiosAuth.patch("/api/users/change-password", {
        currentPassword: passwordForm.currentPassword,
        newPassword: passwordForm.newPassword,
      });

      toast.success("Password updated successfully");

      setPasswordForm({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update password");
    } finally {
      setPasswordLoading(false);
    }
  };

  const getPasswordChecks = (password) => ({
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /\d/.test(password),
    special: /[@$!%*?&]/.test(password),
  });
  const passwordChecks = getPasswordChecks(passwordForm.newPassword);

  // Handle input changes in edit mode
  const handleChange = (e) => {
    setEditData({ ...editData, [e.target.name]: e.target.value });
  };

  // Save changes to backend
  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const res = await axiosAuth.patch(`/api/users`, editData);

      const updatedUser = res.data.user;

      setProfile(updatedUser);
      setEditData(updatedUser);
      setUser(updatedUser);

      setEditMode(false);
      setSuccess("Profile updated!");
    } catch (err) {
      setError("Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-gray-50 dark:bg-neutral-950">
        <div className="text-slate-500 dark:text-neutral-400">Loading...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center bg-gray-50 dark:bg-neutral-950">
        <div className="text-red-500 dark:text-red-400">{error}</div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] bg-gray-50 dark:bg-neutral-950 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-80 border-r border-gray-200 dark:border-neutral-700 bg-white dark:bg-neutral-900 flex-shrink-0 flex flex-col">
        <div className="flex flex-col items-center py-10 px-6 border-b border-gray-100 dark:border-neutral-700">
          <div className="bg-blue-100 dark:bg-blue-950/80 rounded-full p-4 mb-3">
            <User className="w-10 h-10 text-blue-500 dark:text-blue-400" />
          </div>
          <div className="text-xl font-semibold text-gray-800 dark:text-neutral-100">
            {(profile.firstName || "") + " " + (profile.lastName || "")}
          </div>
          <div className="text-gray-500 dark:text-neutral-400 text-sm">{profile.email || "—"}</div>
          <div className="flex items-center mt-2">
            <span className="h-2 w-2 rounded-full bg-green-500 mr-2"></span>
            <span className="text-green-600 dark:text-green-400 text-xs">Online</span>
          </div>
        </div>
        <nav className="flex-1 px-2 py-6 space-y-1">
          <SidebarItem
            icon={<User className="w-5 h-5" />}
            label="Profile Information"
            currentTab={currentTab}
            setCurrentTab={handleTabChange}
          />
          <SidebarItem
            icon={<Settings className="w-5 h-5" />}
            label="Account Settings"
            currentTab={currentTab}
            setCurrentTab={handleTabChange}
          />
          <SidebarItem
            icon={<Shield className="w-5 h-5" />}
            label="Security"
            currentTab={currentTab}
            setCurrentTab={handleTabChange}
          />
          <SidebarItem
            icon={<CreditCard className="w-5 h-5" />}
            label="Billing"
            currentTab={currentTab}
            setCurrentTab={handleTabChange}
          />
          <SidebarItem
            icon={<PanelsTopLeft className="w-5 h-5" />}
            label="Domain Management"
            currentTab={currentTab}
            setCurrentTab={handleTabChange}
          />
          {/* <SidebarItem
            icon={<Settings className="w-5 h-5" />}
            label="QR Customization"
            currentTab={currentTab}
            setCurrentTab={handleTabChange}
          /> */}
          <SidebarItem
            icon={<Shield className="w-5 h-5" />}
            label="Privacy & Terms"
            currentTab={currentTab}
            setCurrentTab={handleTabChange}
          />
          {/* <SidebarItem
            icon={<Bell className="w-5 h-5" />}
            label="Notifications"
            currentTab={currentTab}
            setCurrentTab={handleTabChange}
          /> */}
          {/* <SidebarItem
            icon={<HelpCircle className="w-5 h-5" />}
            label="Help & Support"
            currentTab={currentTab}
            setCurrentTab={handleTabChange}
          /> */}
          <button
            type="button"
            onClick={() => navigate("/developer")}
            className="w-full flex items-center justify-between px-4 py-3 rounded-lg text-left transition text-gray-700 dark:text-neutral-200 hover:bg-gray-50 dark:hover:bg-neutral-800"
          >
            <span className="flex items-center gap-3">
              <KeyRound className="w-5 h-5" /> API Keys
            </span>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </button>
          <button
            type="button"
            onClick={() => navigate("/developer/webhooks")}
            className="w-full flex items-center justify-between px-4 py-3 rounded-lg text-left transition text-gray-700 dark:text-neutral-200 hover:bg-gray-50 dark:hover:bg-neutral-800"
          >
            <span className="flex items-center gap-3">
              <Webhook className="w-5 h-5" /> Webhooks
            </span>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </button>
          <button
            type="button"
            onClick={() => navigate("/integrations")}
            className="w-full flex items-center justify-between px-4 py-3 rounded-lg text-left transition text-gray-700 dark:text-neutral-200 hover:bg-gray-50 dark:hover:bg-neutral-800"
          >
            <span className="flex items-center gap-3">
              <Plug className="w-5 h-5" /> Integrations
            </span>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </button>
          <button
            type="button"
            onClick={() => navigate("/developer/apps")}
            className="w-full flex items-center justify-between px-4 py-3 rounded-lg text-left transition text-gray-700 dark:text-neutral-200 hover:bg-gray-50 dark:hover:bg-neutral-800"
          >
            <span className="flex items-center gap-3">
              <Blocks className="w-5 h-5" /> Build an app
            </span>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </button>
        </nav>
        <div className="px-6 pb-6 space-y-4 mt-auto">
          <AppThemeSegmentedToggle />
        </div>
      </aside>
      {/* Main Content */}
      {currentTab === "Profile Information" && (
        <main className="flex-1 flex justify-center items-start py-12 px-4 md:px-12 bg-gray-50 dark:bg-neutral-950">
          <section className="w-full max-w-3xl bg-white dark:bg-neutral-900 rounded-2xl shadow border border-gray-200 dark:border-neutral-700 p-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-neutral-100">Personal Information</h2>
              <button
                className="flex items-center gap-2 px-4 py-2 border border-gray-300 dark:border-neutral-600 rounded-lg text-gray-700 dark:text-neutral-200 hover:bg-gray-100 dark:hover:bg-neutral-800 transition"
                onClick={() => {
                  setEditMode((v) => !v);
                  setEditData(profile);
                  setSuccess("");
                  setError("");
                }}
              >
                <Edit2 className="w-4 h-4" />
                {editMode ? "Cancel" : "Edit"}
              </button>
            </div>
            <form className="space-y-6" onSubmit={handleSave}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ProfileField
                  label="First Name"
                  name="firstName"
                  //value={editMode ? editData.firstName : profile.firstName}
                  value={editData.firstName}
                  editable={editMode}
                  onChange={handleChange}
                />
                <ProfileField
                  label="Last Name"
                  name="lastName"
                  value={editData.lastName}
                  editable={editMode}
                  onChange={handleChange}
                />
              </div>
              <ProfileField
                label="Username"
                name="username"
                value={editData.username}
                editable={editMode}
                onChange={handleChange}
              />
              <ProfileField
                label="Email"
                name="email"
                value={editData.email}
                editable={editMode}
                onChange={handleChange}
              />
              <ProfileField label="Bio" name="bio" value={editData.bio} editable={editMode} onChange={handleChange} />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <ProfileField
                  label="Location"
                  name="location"
                  value={editData.location}
                  editable={editMode}
                  onChange={handleChange}
                />
                <ProfileField
                  label="Website"
                  name="website"
                  value={editData.website}
                  editable={editMode}
                  onChange={handleChange}
                />
              </div>
              {editMode && (
                <div className="flex gap-3 justify-end pt-4">
                  <button
                    type="button"
                    className="px-5 py-2 rounded-lg border border-gray-300 dark:border-neutral-600 text-gray-700 dark:text-neutral-200 hover:bg-gray-100 dark:hover:bg-neutral-800 transition"
                    onClick={() => setEditMode(false)}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition"
                    disabled={saving}
                  >
                    {saving ? "Saving..." : "Save Changes"}
                  </button>
                </div>
              )}
              {success && <div className="text-green-600 dark:text-green-400 text-center">{success}</div>}
              {error && <div className="text-red-500 dark:text-red-400 text-center">{error}</div>}
            </form>
          </section>
        </main>
      )}
      {/* Account Settings */}
      {currentTab === "Account Settings" && (
        <main className="flex-1 flex justify-center items-start py-12 px-4 md:px-12 bg-gray-50 dark:bg-neutral-950">
          <section className="w-full max-w-3xl bg-white dark:bg-neutral-900 rounded-2xl shadow border border-gray-200 dark:border-neutral-700 p-8">
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-neutral-100 mb-2">Account Settings</h2>
              <p className="text-gray-600 dark:text-neutral-400">Manage your account preferences and privacy settings.</p>
            </div>

            {/* Privacy Settings */}
            <div className="space-y-6">
              <div className="border-b border-gray-200 dark:border-neutral-700 pb-6">
                <h3 className="text-lg font-medium text-gray-900 dark:text-neutral-100 mb-4">Privacy Settings</h3>

                <div className="flex items-center justify-between gap-4 p-4 border border-gray-200 dark:border-neutral-600 rounded-lg dark:bg-neutral-800/50">
                  <div className="min-w-0 flex-1">
                    <h4 className="text-sm font-medium text-gray-900 dark:text-neutral-100">Portfolio Visibility</h4>
                    <p className="text-sm text-gray-600 dark:text-neutral-400 mt-1">
                      Allow your portfolios to be visible to the public. When disabled, only you can view your
                      portfolios.
                    </p>
                  </div>
                  <div className="ml-4 shrink-0 flex-none">
                    <ToggleSwitch enabled={portfolioVisible} onChange={setPortfolioVisible} />
                  </div>
                </div>

                <div className="mt-3 text-xs text-gray-500 dark:text-neutral-500">
                  {portfolioVisible
                    ? "✓ Your portfolios are currently visible to everyone"
                    : "⚠ Your portfolios are currently private"}
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200 dark:border-neutral-700">
                <h3 className="text-lg font-medium text-gray-900 dark:text-neutral-100 mb-4">Portfolio Branding</h3>
                <PortfolioBranding />
              </div>
            </div>
          </section>
        </main>
      )}
      {/* Billing */}
      {currentTab === "Billing" && <ManageBillingComponent />}
      {/* Domain Management */}
      {currentTab === "Domain Management" && <DomainManagementPanel apiUrl={apiUrl} user={user} />}
      {/* {currentTab === "QR Customization" && (
        <main className="flex-1 flex justify-center items-start py-12 px-4 md:px-12 bg-gray-50 dark:bg-neutral-950">
          <section className="w-full max-w-4xl bg-white dark:bg-neutral-900 rounded-2xl shadow border border-gray-200 dark:border-neutral-700 p-8">
            <QRWidgetSettings />
          </section>
        </main>
      )}
      {/* Security - password reset */}
      {currentTab === "Security" && (
        <main className="flex-1 flex justify-center items-start py-12 px-4 md:px-12 bg-gray-50 dark:bg-neutral-950">
          <section className="w-full max-w-3xl bg-white dark:bg-neutral-900 rounded-2xl shadow border border-gray-200 dark:border-neutral-700 p-8">
            <div className="mb-8">
              <h2 className="text-xl font-semibold text-gray-900 dark:text-neutral-100 mb-2">Security</h2>
              <p className="text-gray-600 dark:text-neutral-400">Update your password</p>
            </div>

            <div className="space-y-6">
              <div className="relative">
                <input
                  type={showPassword.current ? "text" : "password"}
                  placeholder="Current Password"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 dark:border-neutral-600 dark:bg-neutral-800 px-4 py-2 pr-10 text-gray-900 dark:text-neutral-100"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => ({ ...prev, current: !prev.current }))}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-neutral-400"
                >
                  {showPassword.current ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <div>
                {/* INPUT WRAPPER to ensure display icon and rules are not overlapped */}
                <div className="relative">
                  <input
                    type={showPassword.new ? "text" : "password"}
                    placeholder="New Password"
                    value={passwordForm.newPassword}
                    onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                    className="w-full rounded-lg border border-gray-300 dark:border-neutral-600 dark:bg-neutral-800 px-4 py-2 pr-10 text-gray-900 dark:text-neutral-100"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => ({ ...prev, new: !prev.new }))}
                    className="absolute right-3 inset-y-0 flex items-center text-gray-500 hover:text-gray-700 dark:text-neutral-400 dark:hover:text-neutral-200"
                  >
                    {showPassword.new ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {/* PASSWORD RULES */}
                <div className="mt-2 space-y-1 text-sm">
                  <PasswordRule valid={passwordChecks.length} label="At least 8 characters" />
                  <PasswordRule valid={passwordChecks.upper} label="One uppercase letter" />
                  <PasswordRule valid={passwordChecks.lower} label="One lowercase letter" />
                  <PasswordRule valid={passwordChecks.number} label="One number" />
                  <PasswordRule valid={passwordChecks.special} label="One special character" />
                </div>
              </div>

              <div className="relative">
                <input
                  type={showPassword.confirm ? "text" : "password"}
                  placeholder="Confirm New Password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                  className="w-full rounded-lg border border-gray-300 dark:border-neutral-600 dark:bg-neutral-800 px-4 py-2 pr-10 text-gray-900 dark:text-neutral-100"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => ({ ...prev, confirm: !prev.confirm }))}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-neutral-400"
                >
                  {showPassword.confirm ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              <button
                onClick={handlePasswordChange}
                disabled={passwordLoading}
                className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition disabled:bg-gray-400 dark:disabled:bg-neutral-600"
              >
                {passwordLoading ? "Updating..." : "Update Password"}
              </button>
            </div>
          </section>
        </main>
      )}
      {currentTab === "Privacy & Terms" && (
        <main className="flex-1 flex justify-center items-start py-12 px-4 md:px-12 bg-gray-50 dark:bg-neutral-950">
          <div className="w-full max-w-5xl space-y-10">
            <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow border border-gray-200 dark:border-neutral-700 p-8">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-neutral-100 mb-6">Portfolio privacy policies</h2>
              <PrivacyPolicy />
            </section>
            <section className="bg-white dark:bg-neutral-900 rounded-2xl shadow border border-gray-200 dark:border-neutral-700 p-8">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-neutral-100 mb-6">Portfolio terms of service</h2>
              <TermsOfService />
            </section>
          </div>
        </main>
      )}
    </div>
  );
}

// Sidebar item component
function SidebarItem({ icon, label, currentTab, setCurrentTab }) {
  return (
    <button
      onClick={() => setCurrentTab(label)}
      className={`w-full flex items-center justify-between px-4 py-3 rounded-lg text-left transition ${
        label === currentTab
          ? "bg-gray-100 dark:bg-neutral-800 text-blue-700 dark:text-blue-400 font-semibold"
          : "text-gray-700 dark:text-neutral-300 hover:bg-gray-50 dark:hover:bg-neutral-800/80"
      }`}
      type="button"
    >
      <span className="flex items-center gap-3">
        {icon} {label}
      </span>
      <ChevronRight className="w-4 h-4 text-gray-400 dark:text-neutral-500" />
    </button>
  );
}

// Profile field component
function ProfileField({ label, name, value, editable, onChange }) {
  const displayValue = value !== undefined && value !== null && value !== "" ? value : "—";
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 dark:text-neutral-300 mb-1">{label}</label>
      {editable ? (
        <input
          className="w-full rounded-lg border border-gray-200 dark:border-neutral-600 bg-gray-100 dark:bg-neutral-800 px-4 py-2 text-gray-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-800"
          name={name}
          value={value ?? ""}
          onChange={onChange}
        />
      ) : (
        <div className="w-full rounded-lg border border-gray-200 dark:border-neutral-600 bg-gray-100 dark:bg-neutral-800 px-4 py-2 text-gray-900 dark:text-neutral-100">
          {displayValue}
        </div>
      )}
    </div>
  );
}

// Toggle switch component - explicit 52x24px ensures pill shape on mobile (avoids 44x44 touch-target circle)
function ToggleSwitch({ enabled, onChange }) {
  return (
    <button
      type="button"
      style={{
        width: "52px",
        minWidth: "52px",
        height: "24px",
        minHeight: "24px",
        maxHeight: "24px",
      }}
      className={`relative inline-flex shrink-0 flex-none items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:focus:ring-offset-neutral-900 ${
        enabled ? "bg-blue-600" : "bg-gray-200 dark:bg-neutral-600"
      }`}
      onClick={() => onChange(!enabled)}
    >
      <span className="sr-only">Toggle portfolio visibility</span>
      <span
        className={`absolute left-1 top-1/2 h-4 w-4 -translate-y-1/2 transform rounded-full bg-white shadow transition-transform ${
          enabled ? "translate-x-7" : "translate-x-0"
        }`}
      />
    </button>
  );
}

function DomainsLoadErrorPanel({ onRetry }) {
  return (
    <div
      role="alert"
      className="text-center py-12 border border-red-200 dark:border-red-900/50 rounded-lg dark:bg-red-950/20 px-4"
    >
      <p className="text-gray-800 dark:text-neutral-200 mb-4">We could not load your domains. Try again.</p>
      <button
        type="button"
        onClick={onRetry}
        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
      >
        Retry loading domains
      </button>
    </div>
  );
}

function DomainManagementPanel({ apiUrl, user }) {
  const attachUiOn = isByodAttachUiEnabled();
  const recoveryOn = isDomainManagementRecoveryEnabled();
  const [searchParams] = useSearchParams();
  const [domains, setDomains] = useState([]);
  const [loadingDomains, setLoadingDomains] = useState(false);
  const [domainsLoadError, setDomainsLoadError] = useState(false);
  const [domainsLoadSucceeded, setDomainsLoadSucceeded] = useState(false);
  const domainsLoadRequestRef = useRef(0);
  const verifyInFlightRef = useRef(new Set());
  const [verifyingDomainIds, setVerifyingDomainIds] = useState({});
  const [newDomain, setNewDomain] = useState("");
  const [addingDomain, setAddingDomain] = useState(false);
  const [domainSetup, setDomainSetup] = useState(null);
  const [domainDnsHints, setDomainDnsHints] = useState(() => readDomainDnsHints());
  const [domainVerifyById, setDomainVerifyById] = useState({});
  const [attachPortfolios, setAttachPortfolios] = useState([]);
  const [loadingAttachPortfolios, setLoadingAttachPortfolios] = useState(false);
  const [attachPortfolioLoadError, setAttachPortfolioLoadError] = useState(false);
  const [selectedAttachPortfolioId, setSelectedAttachPortfolioId] = useState("");
  const [domainFieldError, setDomainFieldError] = useState("");
  const [attachFormError, setAttachFormError] = useState("");
  const addDomainSubmitLockRef = useRef(false);
  const lastAppliedQueryPortfolioIdRef = useRef(undefined);
  const userOverrodeQueryPortfolioRef = useRef(false);

  const legacyPortfolios = user?.portfolios || [];
  const portfolioOptions = attachUiOn
    ? mergeAttachPortfolioOptions(legacyPortfolios, attachPortfolios)
    : legacyPortfolios;

  const loadDomains = async () => {
    const requestId = recoveryOn ? ++domainsLoadRequestRef.current : 0;
    setLoadingDomains(true);
    if (recoveryOn) {
      setDomainsLoadError(false);
    }
    try {
      const [routerRes, myDomainsRes] = await Promise.all([
        axiosAuth.get(`/api/domains/router`),
        axiosAuth.get(`${apiUrl}/api/domains/myDomains`).catch(() => null),
      ]);
      if (recoveryOn && requestId !== domainsLoadRequestRef.current) {
        return;
      }
      const domainsData = routerRes.data;
      const hints = readDomainDnsHints();
      setDomainDnsHints(hints);

      const userDomains = myDomainsRes?.data?.domains;
      const metaByExactName = {};
      const metaByNormalizedKey = {};
      if (Array.isArray(userDomains)) {
        for (const entry of userDomains) {
          if (!entry?.domain) continue;
          const meta = {
            status: entry.status,
            provider: entry.provider ?? entry.hostingProvider,
            dnsConfigured: entry.dnsConfigured,
            records: entry.records,
            instructions: entry.instructions,
            apexGuidance: entry.apexGuidance,
          };
          metaByExactName[entry.domain] = meta;
          if (recoveryOn) {
            metaByNormalizedKey[normalizeDomainHintKey(entry.domain)] = meta;
          }
        }
      }

      const metaForName = (name) => {
        if (!name) return {};
        if (metaByExactName[name]) return metaByExactName[name];
        if (recoveryOn) {
          return metaByNormalizedKey[normalizeDomainHintKey(name)] || {};
        }
        return {};
      };

      const merged = (Array.isArray(domainsData) ? domainsData : []).map((row) => {
        const name = row.domain;
        const meta = metaForName(name);
        const hint = recoveryOn ? hints[normalizeDomainHintKey(name)] ?? hints[name] : hints[name];
        return {
          ...row,
          status: meta.status ?? row.status,
          provider: row.provider ?? meta.provider ?? hint?.provider,
          records: row.records ?? meta.records ?? hint?.records,
          instructions: row.instructions ?? meta.instructions ?? hint?.instructions,
          apexGuidance: row.apexGuidance ?? meta.apexGuidance ?? hint?.apexGuidance,
        };
      });
      setDomains(merged);
      if (recoveryOn) {
        setDomainsLoadSucceeded(true);
        setDomainsLoadError(false);
      }
    } catch (error) {
      if (recoveryOn && requestId !== domainsLoadRequestRef.current) {
        return;
      }
      logApiError(error, "Failed to load domains");
      if (error.response?.status !== 404) {
        toast.error("Failed to load domains");
      }
      if (recoveryOn) {
        setDomainsLoadError(true);
      } else {
        setDomains([]);
      }
    } finally {
      if (!recoveryOn || requestId === domainsLoadRequestRef.current) {
        setLoadingDomains(false);
      }
    }
  };

  useEffect(() => {
    loadDomains();
  }, []);

  const queryPortfolioId = searchParams.get("portfolioId");

  useEffect(() => {
    if (!attachUiOn) {
      return;
    }

    const optionIds = new Set(
      portfolioOptions.map((p) => (p.portfolioId ? String(p.portfolioId) : "")).filter(Boolean),
    );
    const queryChanged = queryPortfolioId !== lastAppliedQueryPortfolioIdRef.current;

    if (queryChanged) {
      lastAppliedQueryPortfolioIdRef.current = queryPortfolioId;
      userOverrodeQueryPortfolioRef.current = false;
      if (queryPortfolioId) {
        const id = String(queryPortfolioId);
        setSelectedAttachPortfolioId(optionIds.has(id) ? id : "");
      }
      return;
    }

    if (queryPortfolioId) {
      const id = String(queryPortfolioId);
      if (optionIds.has(id)) {
        setSelectedAttachPortfolioId((prev) => {
          if (userOverrodeQueryPortfolioRef.current) return prev;
          return prev === "" ? id : prev;
        });
      }
      return;
    }

    if (portfolioOptions.length === 1 && portfolioOptions[0].portfolioId) {
      setSelectedAttachPortfolioId((prev) => prev || String(portfolioOptions[0].portfolioId));
    }
  }, [attachUiOn, queryPortfolioId, portfolioOptions]);

  useEffect(() => {
    if (!attachUiOn) {
      return;
    }

    let cancelled = false;

    const loadMine = async () => {
      setLoadingAttachPortfolios(true);
      try {
        const res = await portfolioApi.getMine();
        if (cancelled) return;
        const rows = Array.isArray(res.data?.portfolios) ? res.data.portfolios : [];
        setAttachPortfolios(rows);
        setAttachPortfolioLoadError(false);
      } catch (error) {
        logApiError(error, "Failed to load portfolios for BYOD attach");
        if (!cancelled) {
          setAttachPortfolios([]);
          setAttachPortfolioLoadError(true);
        }
      } finally {
        if (!cancelled) {
          setLoadingAttachPortfolios(false);
        }
      }
    };

    loadMine();
    return () => {
      cancelled = true;
    };
  }, [attachUiOn]);

  const handleAddDomain = async () => {
    if (!newDomain.trim()) return;
    if (addDomainSubmitLockRef.current) return;

    let domainPayload = newDomain.trim();
    if (attachUiOn) {
      setDomainFieldError("");
      setAttachFormError("");
      const validated = validateByodHostname(newDomain);
      if (!validated.ok) {
        setDomainFieldError(validated.error);
        return;
      }
      domainPayload = validated.hostname;
      setNewDomain(validated.hostname);
    }

    addDomainSubmitLockRef.current = true;
    setAddingDomain(true);
    try {
      const body = { domain: domainPayload };
      if (attachUiOn && selectedAttachPortfolioId) {
        body.portfolioId = selectedAttachPortfolioId;
      }

      const response = await axiosAuth.post(`${apiUrl}/api/domains/custom`, body);
      const data = response.data || {};

      const setup = {
        domain: data.domain || domainPayload,
        records: data.records || [],
        apexGuidance: data.apexGuidance || null,
        instructions: data.instructions || null,
        provider: data.provider,
      };
      setDomainSetup(setup);
      persistDomainDnsHint(setup.domain, setup);
      setDomainDnsHints(readDomainDnsHints());

      await loadDomains();
      setNewDomain("");
      toast.success("Domain added successfully!");
    } catch (error) {
      logApiError(error, "Failed to add domain");
      const message =
        error.response?.data?.message ||
        error.response?.data?.error ||
        "Failed to add domain";
      if (attachUiOn) {
        setAttachFormError(byodCustomDomainErrorMessage(error));
      } else {
        toast.error(message);
      }
    } finally {
      addDomainSubmitLockRef.current = false;
      setAddingDomain(false);
    }
  };

  const handleRemoveDomain = async (domainId) => {
    if (!window.confirm("Are you sure you want to remove this domain?")) return;

    try {
      await axiosAuth.delete(`${apiUrl}/api/domains/${domainId}`);
      await axiosAuth.delete(`/api/domains/router/${domainId}`);

      setDomains((prev) => prev.filter((domain) => domain._id !== domainId));
      toast.success("Domain removed successfully!");
    } catch (error) {
      logApiError(error, "Failed to remove domain");
      toast.error("Failed to remove domain");
    }
  };

  const handleVerifyDomain = async (domainId) => {
  const domain = domains.find((d) => d._id === domainId);
  if (!domain) {
    toast.error("Domain not found");
    return;
  }

  if (recoveryOn) {
    if (verifyInFlightRef.current.has(domainId)) {
      return;
    }
    verifyInFlightRef.current.add(domainId);
    setVerifyingDomainIds((prev) => ({ ...prev, [domainId]: true }));
    setDomainVerifyById((prev) => {
      const next = { ...prev };
      delete next[domainId];
      return next;
    });
  }

  try {
      const response = await axiosAuth.post(`${apiUrl}/api/domains/verify/${domain.domain}`);
      const interpreted = interpretDomainVerifyResult(response.status, response.data);

      if (interpreted.kind === "cloudflare") {
        setDomainVerifyById((prev) => ({
          ...prev,
          [domainId]: { status: interpreted.status, reason: interpreted.reason },
        }));
      }

      if (interpreted.toast === "success") {
        if (recoveryOn) {
          setDomainVerifyById((prev) => {
            const next = { ...prev };
            delete next[domainId];
            return next;
          });
        }
        await loadDomains();
        toast.success("Domain verification completed!");
      } else if (interpreted.toast === "info") {
        toast.info(interpreted.message);
      } else if (interpreted.kind === "vercel") {
        toast.error(interpreted.message);
      } else {
        toast.error(interpreted.message);
      }
    } catch (error) {
      logApiError(error, "Failed to verify domain");
      const status = error.response?.status;
      const data = error.response?.data;
      const interpreted = interpretDomainVerifyResult(status, data);

      if (interpreted.kind === "cloudflare") {
        setDomainVerifyById((prev) => ({
          ...prev,
          [domainId]: { status: interpreted.status, reason: interpreted.reason },
        }));
        toast.error(interpreted.message);
        return;
      }

      toast.error(data?.message || "Failed to verify domain");
    } finally {
    if (recoveryOn) {
      verifyInFlightRef.current.delete(domainId);
      setVerifyingDomainIds((prev) => {
        const next = { ...prev };
        delete next[domainId];
        return next;
      });
    }
  }
  };

  const handleAttachPortfolioSelect = (nextPortfolioId) => {
    if (queryPortfolioId) {
      userOverrodeQueryPortfolioRef.current = true;
    }
    setSelectedAttachPortfolioId(nextPortfolioId);
  };

  const addDomainField = attachUiOn ? (
    <ByodAttachAddDomainForm
      newDomain={newDomain}
      setNewDomain={setNewDomain}
      setDomainFieldError={setDomainFieldError}
      domainFieldError={domainFieldError}
      attachFormError={attachFormError}
      setAttachFormError={setAttachFormError}
      selectedAttachPortfolioId={selectedAttachPortfolioId}
      onSelectAttachPortfolio={handleAttachPortfolioSelect}
      portfolioOptions={portfolioOptions}
      loadingAttachPortfolios={loadingAttachPortfolios}
      attachPortfolioLoadError={attachPortfolioLoadError}
      handleAddDomain={handleAddDomain}
      addingDomain={addingDomain}
    />
  ) : (
    <div className="flex flex-col sm:flex-row gap-3">
      <input
        type="text"
        placeholder="Enter your domain (e.g., myportfolio.com)"
        value={newDomain}
        onChange={(e) => setNewDomain(e.target.value)}
        className="flex-1 min-w-0 rounded-lg border border-gray-300 dark:border-neutral-600 dark:bg-neutral-800 px-4 py-2 text-gray-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        onKeyDown={(e) => e.key === "Enter" && handleAddDomain()}
      />
      <button
        onClick={handleAddDomain}
        disabled={!newDomain.trim() || addingDomain}
        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition shrink-0"
      >
        {addingDomain ? "Adding..." : "Add Domain"}
      </button>
    </div>
  );

  return (
    <main className="flex flex-col justify-center items-start py-12 px-4 md:px-12 bg-gray-50 dark:bg-neutral-950 w-full min-w-0">
      <section className="w-full min-w-0">
        <DomainLookup />
      </section>

      <section className="w-full max-w-4xl min-w-0 bg-white dark:bg-neutral-900 rounded-2xl shadow border border-gray-200 dark:border-neutral-700 p-4 sm:p-8">
        <div className="mb-8">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-neutral-100 mb-2">Domain Management</h2>
          <p className="text-gray-600 dark:text-neutral-400">
            Connect custom domains to your portfolios and manage DNS settings.
          </p>
        </div>

        <div className="border border-gray-200 dark:border-neutral-600 rounded-lg p-6 mb-6 dark:bg-neutral-800/30">
          <h3 className="text-lg font-medium text-gray-900 dark:text-neutral-100 mb-4">Add New Domain</h3>
          {addDomainField}
          <p className="text-sm text-gray-500 dark:text-neutral-500 mt-2">
            Make sure you own this domain and can configure its DNS settings.
          </p>
          {domainSetup &&
          (hasDnsSetupPanelContent(domainSetup) || shouldShowVercelStaticInstructions(domainSetup.provider)) ? (
            <CustomDomainDnsGuidance setup={domainSetup} titlePrefix="DNS records" />
          ) : null}
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900 dark:text-neutral-100">Your Domains</h3>

          {loadingDomains ? (
            <div className="text-center py-12">
              <div className="text-gray-500 dark:text-neutral-400">Loading domains...</div>
            </div>
          ) : (
            <>
              {recoveryOn && domainsLoadError ? (
                <DomainsLoadErrorPanel onRetry={loadDomains} />
              ) : null}
              {!Array.isArray(domains) || domains.length === 0 ? (
                recoveryOn && (domainsLoadError || !domainsLoadSucceeded) ? null : (
                  <div className="text-center py-12 border border-gray-200 dark:border-neutral-600 rounded-lg dark:bg-neutral-800/30">
                    <PanelsTopLeft className="w-12 h-12 text-gray-400 dark:text-neutral-500 mx-auto mb-4" />
                    <h4 className="text-lg font-medium text-gray-900 dark:text-neutral-100 mb-2">No domains added yet</h4>
                    <p className="text-gray-600 dark:text-neutral-400">Add your first custom domain to get started.</p>
                  </div>
                )
              ) : (
                <div className="space-y-3">
                  {domains.map((domain) => (
                    <DomainCard
                      key={domain._id || domain.id || Math.random()}
                      domain={domain}
                      portfolios={portfolioOptions}
                      onRemove={handleRemoveDomain}
                      onVerify={handleVerifyDomain}
                      verifyStatus={domainVerifyById[domain._id]}
                      dnsHints={domainDnsHints}
                      attachUiOn={attachUiOn}
                      recoveryOn={recoveryOn}
                      isVerifying={Boolean(verifyingDomainIds[domain._id])}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        {listShowsVercelStaticBlock(domains, domainDnsHints) ? (
          <div className="mt-8">
            <VercelDnsConfigurationInstructions
              showApexA={domains.some(
                (d) =>
                  shouldShowVercelStaticInstructions(d.provider ?? domainDnsHints[d.domain]?.provider) &&
                  isApexDomain(d.domain),
              )}
            />
          </div>
        ) : null}
      </section>
    </main>
  );
}

function ByodAttachAddDomainForm({
  newDomain,
  setNewDomain,
  setDomainFieldError,
  domainFieldError,
  attachFormError,
  setAttachFormError,
  selectedAttachPortfolioId,
  onSelectAttachPortfolio,
  portfolioOptions,
  loadingAttachPortfolios,
  attachPortfolioLoadError,
  handleAddDomain,
  addingDomain,
}) {
  const domainInputId = "byod-attach-domain-input";
  const portfolioSelectId = "byod-attach-portfolio-select";

  return (
  <div className="space-y-3">
    <div>
      <label htmlFor={domainInputId} className="block text-sm font-medium text-gray-700 dark:text-neutral-300 mb-1">
        Domain hostname
      </label>
      <input
        id={domainInputId}
        type="text"
        placeholder="Enter your domain (e.g., myportfolio.com)"
        value={newDomain}
        onChange={(e) => {
          setNewDomain(e.target.value);
          setDomainFieldError("");
          setAttachFormError("");
        }}
        aria-invalid={domainFieldError ? "true" : undefined}
        aria-describedby={domainFieldError ? `${domainInputId}-error` : undefined}
        className="w-full min-w-0 rounded-lg border border-gray-300 dark:border-neutral-600 dark:bg-neutral-800 px-4 py-2 text-gray-900 dark:text-neutral-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        onKeyDown={(e) => e.key === "Enter" && handleAddDomain()}
        onBlur={() => {
          const validated = validateByodHostname(newDomain);
          if (validated.ok) {
            setNewDomain(validated.hostname);
            return;
          }
          const normalized = normalizeByodHostnameInput(newDomain);
          if (normalized && normalized !== newDomain) {
            setNewDomain(normalized);
          }
        }}
      />
      {domainFieldError ? (
        <p id={`${domainInputId}-error`} role="alert" className="mt-1 text-sm text-red-600 dark:text-red-400">
          {domainFieldError}
        </p>
      ) : null}
    </div>

    {attachPortfolioLoadError ? (
      <p role="status" className="text-sm text-amber-700 dark:text-amber-400">
        Could not load your full portfolio list. You can still use portfolios linked to your account below.
      </p>
    ) : null}

    {portfolioOptions.length > 0 || loadingAttachPortfolios ? (
      <div>
        <label
          htmlFor={portfolioSelectId}
          className="block text-sm font-medium text-gray-700 dark:text-neutral-300 mb-1"
        >
          Portfolio
        </label>
        <select
          id={portfolioSelectId}
          className="w-full sm:max-w-md px-3 py-2 text-sm border border-gray-300 dark:border-neutral-600 rounded-lg bg-white dark:bg-neutral-800 dark:text-neutral-200"
          value={selectedAttachPortfolioId}
          onChange={(e) => onSelectAttachPortfolio(e.target.value)}
          disabled={loadingAttachPortfolios}
        >
          <option value="">Select portfolio (optional)</option>
          {portfolioOptions.map((portfolio) =>
            portfolio.portfolioId ? (
              <option key={portfolio.portfolioId} value={portfolio.portfolioId}>
                {portfolioAttachOptionLabel(portfolio)}
              </option>
            ) : null,
          )}
        </select>
      </div>
    ) : !loadingAttachPortfolios ? (
      <p className="text-sm text-gray-600 dark:text-neutral-400">
        <Link to="/dashboard" className="text-blue-600 dark:text-blue-400 underline font-medium">
          Go to your dashboard
        </Link>{" "}
        to create a portfolio before attaching a domain.
      </p>
    ) : null}

    {attachFormError ? (
      <p role="alert" className="text-sm text-red-600 dark:text-red-400">
        {attachFormError}
      </p>
    ) : null}

    <button
      type="button"
      onClick={handleAddDomain}
      disabled={!newDomain.trim() || addingDomain}
      className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition shrink-0"
    >
      {addingDomain ? "Adding..." : "Add Domain"}
    </button>
  </div>
  );
}

// domain card component
function DomainCard({
  domain,
  onRemove,
  onVerify,
  verifyStatus,
  dnsHints = {},
  portfolios = [],
  attachUiOn = false,
  recoveryOn = false,
  isVerifying = false,
}) {
  const setup = guidanceForDomain(domain, dnsHints);
  const showGuidance = domainNeedsDnsGuidance(domain, dnsHints);
  const [selectedPortfolio, setSelectedPortfolio] = useState(domain.portfolioId || "");
  const [connectError, setConnectError] = useState("");
  const [connectPending, setConnectPending] = useState(false);
  const [connectSuccessMessage, setConnectSuccessMessage] = useState("");
  const portfolioList = Array.isArray(portfolios) ? portfolios : [];

  const onConnectProject = async (_domainName, portfolioId) => {
    if (attachUiOn) {
      if (connectPending) return;
      setConnectError("");
      setConnectSuccessMessage("");
      const previous = selectedPortfolio;
      setSelectedPortfolio(portfolioId);
      setConnectPending(true);
      try {
        const res = await axiosAuth.patch(`/api/domains/router/${domain._id}`, {
          domain: domain.domain,
          portfolioId: portfolioId,
        });
        setSelectedPortfolio(res.data.portfolioId);
        const label = portfolioList.find((p) => p.portfolioId === portfolioId);
        const attachedName = label ? portfolioAttachOptionLabel(label) : "portfolio";
        setConnectSuccessMessage(`Attached ${domain.domain} to ${attachedName}.`);
      } catch (error) {
        logApiError(error, "Failed to connect domain to portfolio");
        setSelectedPortfolio(previous);
        setConnectError(attachmentErrorMessage(error));
      } finally {
        setConnectPending(false);
      }
      return;
    }

    const res = await axiosAuth.patch(`/api/domains/router/${domain._id}`, {
      domain: domain.domain,
      portfolioId: portfolioId,
    });
    setSelectedPortfolio(res.data.portfolioId);
  };

  // const selectedPortfolio = user?.portfolios?.find(p => p.portfolioId === domain.portfolioId);

  return (
    <div className="border border-gray-200 dark:border-neutral-600 rounded-lg p-4 hover:border-gray-300 dark:hover:border-neutral-500 transition dark:bg-neutral-800/40">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 mb-2">
            <h4 className="font-medium text-gray-900 dark:text-neutral-100">
              <a
                href={`https://${domain.domain}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-blue-600 dark:hover:text-blue-400 hover:underline"
              >
                {domain.domain}
              </a>
            </h4>
            {/* <span
              className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                domain.status,
              )}`}
            >
              {getStatusIcon(domain.status)}
              {domain.status ? domain.status.charAt(0).toUpperCase() + domain.status.slice(1) : "Unknown"}
            </span> */}
          </div>
          <div className="text-sm text-gray-600 dark:text-neutral-400 space-y-1">
            <p>Added: {new Date(domain.createdAt).toLocaleDateString()}</p>
            {domain.lastVerified && <p>Last verified: {new Date(domain.lastVerified).toLocaleDateString()}</p>}
            {domain.connectedProject && <p>Connected to: {domain.connectedProject}</p>}
            {recoveryOn && verifyStatus?.status ? (
              <DomainVerifyStatus status={verifyStatus.status} reason={verifyStatus.reason} />
            ) : recoveryOn && domain.status ? (
              <p className="mt-2" data-testid="domain-card-status">
                <DomainStoredStatusBadge status={domain.status} />
              </p>
            ) : verifyStatus ? (
              <DomainVerifyStatus status={verifyStatus.status} reason={verifyStatus.reason} />
            ) : null}
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 sm:ml-4 shrink-0">
          <button
            type="button"
            onClick={() => onVerify(domain._id)}
            disabled={recoveryOn ? isVerifying : undefined}
            aria-label={
              recoveryOn
                ? isVerifying
                  ? `Verifying ${domain.domain}`
                  : `Verify ${domain.domain}`
                : attachUiOn
                  ? `Verify ${domain.domain}`
                  : undefined
            }
            className={
              recoveryOn
                ? "px-3 py-1 text-sm border border-blue-300 dark:border-blue-700 text-blue-600 dark:text-blue-400 rounded hover:bg-blue-50 dark:hover:bg-blue-950/40 transition disabled:opacity-60 disabled:cursor-not-allowed"
                : "px-3 py-1 text-sm border border-blue-300 dark:border-blue-700 text-blue-600 dark:text-blue-400 rounded hover:bg-blue-50 dark:hover:bg-blue-950/40 transition"
            }
          >
            {recoveryOn && isVerifying ? "Verifying..." : "Verify"}
          </button>
          {attachUiOn && portfolioList.length === 0 ? (
            <Link
              to="/dashboard"
              className="text-sm text-blue-600 dark:text-blue-400 underline font-medium whitespace-nowrap"
            >
              Go to dashboard
            </Link>
          ) : null}
          {portfolioList.length > 0 && (
            <select
              className="px-2 py-1 text-sm border border-gray-300 dark:border-neutral-600 rounded bg-white dark:bg-neutral-800 dark:text-neutral-200 hover:border-gray-400 dark:hover:border-neutral-500 transition min-w-0"
              value={selectedPortfolio}
              onChange={(e) => onConnectProject(domain.domain, e.target.value)}
              disabled={attachUiOn ? connectPending : undefined}
              aria-label={attachUiOn ? `Portfolio for ${domain.domain}` : undefined}
            >
              <option value="" disabled>
                Select portfolio
              </option>

              {portfolioList.map((portfolio) =>
                portfolio.portfolioId ? (
                  <option
                    key={attachUiOn ? portfolio.portfolioId || portfolio._id : portfolio._id}
                    value={portfolio.portfolioId}
                  >
                    {attachUiOn
                      ? portfolioAttachOptionLabel(portfolio)
                      : portfolio.portfolioType}
                  </option>
                ) : null,
              )}
            </select>
          )}

          <div></div>

          <button
            {...(attachUiOn ? { type: "button" } : {})}
            onClick={() => onRemove(domain._id)}
            aria-label={attachUiOn ? `Remove ${domain.domain}` : undefined}
            className="px-3 py-1 text-sm text-red-600 dark:text-red-400 border border-red-300 dark:border-red-800 rounded hover:bg-red-50 dark:hover:bg-red-950/50 transition"
          >
            Remove
          </button>
        </div>
      </div>
      {connectSuccessMessage ? (
        <p role="status" aria-live="polite" className="mt-2 text-sm text-emerald-700 dark:text-emerald-400">
          {connectSuccessMessage}
        </p>
      ) : null}
      {connectError ? (
        <p role="alert" className="mt-2 text-sm text-red-600 dark:text-red-400">
          {connectError}
        </p>
      ) : null}
      {showGuidance ? (
        <CustomDomainDnsGuidance setup={setup} titlePrefix="DNS" includeVercelStatic={false} />
      ) : null}
    </div>
  );
}

function PasswordRule({ valid, label }) {
  return (
    <div className={`flex items-center gap-2 ${valid ? "text-green-600 dark:text-green-400" : "text-gray-500 dark:text-neutral-500"}`}>
      <span>{valid ? "✔" : "•"}</span>
      <span>{label}</span>
    </div>
  );
}
