import { useState } from "react";

const passwordRegex = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;

export default function OnboardingAccountStep({ formId = "onboarding-account-form", onComplete }) {
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    password: "",
  });
  const [errors, setErrors] = useState({});

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!form.firstName.trim()) nextErrors.firstName = "First name is required";
    if (!form.lastName.trim()) nextErrors.lastName = "Last name is required";
    if (!form.email.trim()) {
      nextErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(form.email)) {
      nextErrors.email = "Enter a valid email";
    }
    if (!form.password.trim()) {
      nextErrors.password = "Password is required";
    } else if (!passwordRegex.test(form.password)) {
      nextErrors.password =
        "Password must be 8+ chars with upper, lower, number, and special character";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    onComplete(form);
  };

  return (
    <div className="max-w-lg mx-auto">
      <div className="text-center mb-10">
        <h1 className="text-2xl font-semibold text-gray-900 mb-2">Create your account</h1>
        <p className="text-gray-600">Sign up first, then we&apos;ll tailor your profile.</p>
      </div>
      <form id={formId} onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <motionField
            id="account-firstName"
            label="First name"
            value={form.firstName}
            error={errors.firstName}
            onChange={(v) => handleChange("firstName", v)}
          />
          <motionField
            id="account-lastName"
            label="Last name"
            value={form.lastName}
            error={errors.lastName}
            onChange={(v) => handleChange("lastName", v)}
          />
        </div>
        <motionField
          id="account-email"
          label="Email"
          type="email"
          value={form.email}
          error={errors.email}
          onChange={(v) => handleChange("email", v)}
        />
        <motionField
          id="account-password"
          label="Password"
          type="password"
          value={form.password}
          error={errors.password}
          onChange={(v) => handleChange("password", v)}
        />
      </form>
    </div>
  );
}

function motionField({ id, label, type = "text", value, error, onChange }) {
  return (
    <div>
      <label htmlFor={id} className="block mb-1 font-medium text-gray-700">
        {label} *
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full px-3 py-2 border rounded-md ${error ? "border-red-500" : "border-gray-300"}`}
        autoComplete={type === "password" ? "new-password" : type === "email" ? "email" : "given-name"}
      />
      {error ? <p className="text-red-500 text-sm mt-1">{error}</p> : null}
    </div>
  );
}