import React, { useState } from "react";

function buildInitialUserInfo(account, initialUserInfo) {
  return {
    firstName: initialUserInfo?.firstName || account?.firstName || "",
    lastName: initialUserInfo?.lastName || account?.lastName || "",
    email: initialUserInfo?.email || account?.email || "",
    phone: initialUserInfo?.phone || "",
    location: initialUserInfo?.location || "",
    bio: initialUserInfo?.bio || "",
    password: initialUserInfo?.password || account?.password || "",
    username: initialUserInfo?.username || "",
    businessName: initialUserInfo?.businessName || "",
    tagline: initialUserInfo?.tagline || "",
  };
}

export default function UserInfoForm({
  onComplete,
  onBack,
  formId = "onboarding-user-form",
  hideInlineActions = false,
  account = null,
  isBusinessGoal = false,
  initialUserInfo = null,
}) {
  const [userInfo, setUserInfo] = useState(() => buildInitialUserInfo(account, initialUserInfo));

  const [errors, setErrors] = useState({});

  const handleInputChange = (field, value) => {
    setUserInfo((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const passwordRegex = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;

  const getPasswordChecks = (password) => ({
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /\d/.test(password),
    special: /[@$!%*?&]/.test(password),
  });
  const passwordChecks = getPasswordChecks(userInfo.password);

  const validateForm = () => {
    const newErrors = {};
    if (!account) {
      if (!userInfo.firstName.trim()) newErrors.firstName = "First name is required";
      if (!userInfo.lastName.trim()) newErrors.lastName = "Last name is required";
    }
    if (isBusinessGoal && !userInfo.businessName?.trim()) {
      newErrors.businessName = "Business name is required";
    }
    if (!account) {
      if (!userInfo.email.trim()) {
        newErrors.email = "Email is required";
      } else if (!/\S+@\S+\.\S+/.test(userInfo.email)) {
        newErrors.email = "Please enter a valid email";
      }
      if (!userInfo.password.trim()) {
        newErrors.password = "Password is required";
      } else if (!passwordRegex.test(userInfo.password)) {
        newErrors.password =
          "Password must be 8+ chars, include uppercase, lowercase, number, and special character";
      }
    }
    if (!userInfo.username.trim()) newErrors.username = "Username is required";
    if (isBusinessGoal) {
      if (!userInfo.phone?.trim()) newErrors.phone = "Phone is required for your business profile";
      if (!userInfo.location?.trim()) newErrors.location = "Location is required";
    }
    setErrors(newErrors);
    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      const firstField = Object.keys(validationErrors)[0];
      document.getElementById(firstField)?.focus();
      return;
    }
    if (account) {
      onComplete({
        ...userInfo,
        firstName: account.firstName,
        lastName: account.lastName,
        email: account.email,
        password: account.password,
      });
      return;
    }
    onComplete(userInfo);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center mb-12 opacity-0 animate-fade-in" style={{ animationDelay: "0ms" }}>
        <h1 className="mb-4 text-gray-900">
          {isBusinessGoal ? "Tell us about your business" : "Tell us about yourself"}
        </h1>
        <p className="text-gray-600 max-w-2xl mx-auto">
          Complete your profile to get started with FindVirtual.me
        </p>
      </div>

      <form
        id={formId}
        onSubmit={handleSubmit}
        className="space-y-6 opacity-0 animate-fade-in-up"
        style={{ animationDelay: "300ms" }}
      >
        {isBusinessGoal ? (
          <div>
            <label htmlFor="businessName" className="block mb-1 font-medium text-gray-700">
              Business name *
            </label>
            <input
              id="businessName"
              value={userInfo.businessName}
              onChange={(e) => handleInputChange("businessName", e.target.value)}
              className={`w-full px-3 py-2 border rounded-md ${errors.businessName ? "border-red-500" : "border-gray-300"}`}
              placeholder="Your business or brand name"
            />
            {errors.businessName && (
              <p className="text-red-500 text-sm mt-1">{errors.businessName}</p>
            )}
          </div>
        ) : null}

        {isBusinessGoal ? (
          <div>
            <label htmlFor="tagline" className="block mb-1 font-medium text-gray-700">
              Tagline <span className="text-gray-500 font-normal">(optional)</span>
            </label>
            <input
              id="tagline"
              value={userInfo.tagline}
              onChange={(e) => handleInputChange("tagline", e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md"
              placeholder="Short line under your business name on the site"
            />
          </div>
        ) : null}

        {!account ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="firstName" className="block mb-1 font-medium text-gray-700">
              First Name *
            </label>
            <input
              id="firstName"
              value={userInfo.firstName}
              onChange={(e) => handleInputChange("firstName", e.target.value)}
              className={`w-full px-3 py-2 border rounded-md ${errors.firstName ? "border-red-500" : "border-gray-300"}`}
              placeholder="Enter your first name"
            />
            {errors.firstName && <p className="text-red-500 text-sm mt-1">{errors.firstName}</p>}
          </div>
          <div>
            <label htmlFor="lastName" className="block mb-1 font-medium text-gray-700">
              Last Name *
            </label>
            <input
              id="lastName"
              value={userInfo.lastName}
              onChange={(e) => handleInputChange("lastName", e.target.value)}
              className={`w-full px-3 py-2 border rounded-md ${errors.lastName ? "border-red-500" : "border-gray-300"}`}
              placeholder="Enter your last name"
            />
            {errors.lastName && <p className="text-red-500 text-sm mt-1">{errors.lastName}</p>}
          </div>
        </div>
        ) : null}

        {!account ? (
        <div>
          <label htmlFor="email" className="block mb-1 font-medium text-gray-700">
            Email Address *
          </label>
          <input
            id="email"
            type="email"
            value={userInfo.email}
            onChange={(e) => handleInputChange("email", e.target.value)}
            className={`w-full px-3 py-2 border rounded-md ${errors.email ? "border-red-500" : "border-gray-300"}`}
            placeholder="your@email.com"
          />
          {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
        </div>
        ) : null}

        {!account ? (
          <>
            <div>
              <label htmlFor="password" className="block mb-1 font-medium text-gray-700">
                Password *
              </label>
              <input
                id="password"
                type="password"
                value={userInfo.password}
                onChange={(e) => handleInputChange("password", e.target.value)}
                className={`w-full px-3 py-2 border rounded-md ${errors.password ? "border-red-500" : "border-gray-300"}`}
                placeholder="Enter a password"
              />
              {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password}</p>}
            </div>
            <div className="mt-2 space-y-1 text-sm">
              <PasswordRule valid={passwordChecks.length} label="At least 8 characters" />
              <PasswordRule valid={passwordChecks.upper} label="One uppercase letter" />
              <PasswordRule valid={passwordChecks.lower} label="One lowercase letter" />
              <PasswordRule valid={passwordChecks.number} label="One number" />
              <PasswordRule valid={passwordChecks.special} label="One special character" />
            </div>
          </>
        ) : null}

        {/* Username */}
        <div>
          <label htmlFor="username" className="block mb-1 font-medium text-gray-700">
            Username *
          </label>
          <input
            id="username"
            value={userInfo.username}
            onChange={(e) => handleInputChange("username", e.target.value)}
            className={`w-full px-3 py-2 border rounded-md ${errors.username ? "border-red-500" : "border-gray-300"}`}
            placeholder="Choose a username"
          />
          {errors.username && <p className="text-red-500 text-sm mt-1">{errors.username}</p>}
        </div>

        <div>
          <label htmlFor="phone" className="block mb-1 font-medium text-gray-700">
            Phone number{isBusinessGoal ? " *" : ""}
          </label>
          <input
            id="phone"
            type="tel"
            value={userInfo.phone}
            onChange={(e) => handleInputChange("phone", e.target.value)}
            className={`w-full px-3 py-2 border rounded-md ${errors.phone ? "border-red-500" : "border-gray-300"}`}
            placeholder="(555) 123-4567"
          />
          {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
        </div>

        <div>
          <label htmlFor="location" className="block mb-1 font-medium text-gray-700">
            Location{isBusinessGoal ? " *" : ""}
          </label>
          <input
            id="location"
            value={userInfo.location}
            onChange={(e) => handleInputChange("location", e.target.value)}
            className={`w-full px-3 py-2 border rounded-md ${errors.location ? "border-red-500" : "border-gray-300"}`}
            placeholder="City, State/Country"
          />
          {errors.location && <p className="text-red-500 text-sm mt-1">{errors.location}</p>}
        </div>

        {!hideInlineActions ? (
          <div className="flex justify-between items-center pt-6">
            <button
              type="button"
              onClick={onBack}
              className="px-6 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              Back
            </button>
            <button
              type="submit"
              className="px-8 py-2 bg-blue-600 text-white rounded-md font-semibold shadow hover:bg-blue-700 transition-all"
            >
              Complete Setup
            </button>
          </div>
        ) : null}
      </form>
      {/* custom animation styles */}
      <style>
        {`
          @keyframes fade-in {
            to {
              opacity: 1;
            }
          }
          .animate-fade-in {
            animation: fade-in 1s cubic-bezier(.8,0,.2,1) forwards;
          }
          @keyframes fade-in-up {
            to {
              opacity: 1;
              transform: none;
            }
          }
          .animate-fade-in-up {
            animation: fade-in-up 0.7s cubic-bezier(.8,0,.2,1) forwards;
          }
        `}
      </style>
    </div>
  );
}

function PasswordRule({ valid, label }) {
  return (
    <div className={`flex items-center gap-2 ${valid ? "text-green-600" : "text-gray-500"}`}>
      <span>{valid ? "✔" : "•"}</span>
      <span>{label}</span>
    </div>
  );
}
