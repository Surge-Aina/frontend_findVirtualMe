import React, { useCallback, useContext, useEffect, useRef, useState } from "react";
import ProgressBar from "./ProgressBar";
import GoalSelection from "./GoalSelection";
import IndustrySelection from "./IndustrySelection";
import ExperienceSelection from "./ExperienceSelection";
import SkillsSelection from "./SkillsSelection";
import UserInfoForm from "./UserInfoForm";
import OnboardingStickyActions from "./OnboardingStickyActions";
import OnboardingProfileSummary from "./OnboardingProfileSummary";
import OnboardingAccountStep from "./OnboardingAccountStep";
import axios from "axios";
import { toast } from "react-toastify";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "@/shared/context/AuthContext";
import { isOnboardingCompletionRecoveryEnabled } from "@/shared/config/onboardingCompletionRecovery";
import { ensureOnboardingSessionId } from "@/shared/utils/onboardingSession";
import { logApiError } from "@/shared/api/safeLog";

const backendUrl = import.meta.env.VITE_BACKEND_API;

function buildSignupPayload(payload) {
  const { account: _account, ...rest } = payload;
  return rest;
}

export default function OnboardingFlow() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [countdown, setCountdown] = useState(5);
  const [currentStep, setCurrentStep] = useState("account");
  const { login } = useContext(AuthContext);

  const [data, setData] = useState({
    goal: null,
    industry: null,
    experience: null,
    skills: [],
    userInfo: null,
    account: null,
    file: null,
  });

  const recoveryOn = isOnboardingCompletionRecoveryEnabled();
  const [submitting, setSubmitting] = useState(false);
  const [completionPhase, setCompletionPhase] = useState(null);
  const [signupErrorKind, setSignupErrorKind] = useState(null);
  const completionStartedRef = useRef(false);
  const mountedRef = useRef(true);
  const dataRef = useRef(data);
  dataRef.current = data;

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const isBusinessGoal = data.goal === "grow-business";
  const usesStickyFooter = ["account", "userInfo", "skills"].includes(currentStep);

  const handleAccountComplete = (account) => {
    setData((prev) => ({ ...prev, account }));
    setCurrentStep("goal");
  };

  const handleGoalSelect = (goal) => {
    setData((prev) => ({ ...prev, goal }));
    setCurrentStep("industry");
  };

  const handleIndustrySelect = (industry) => {
    setData((prev) => ({ ...prev, industry }));
    if (industry === "tech") {
      setCurrentStep("experience");
    } else {
      setCurrentStep("skills");
    }
  };

  const handleExperienceSelect = (experience) => {
    setData((prev) => ({ ...prev, experience }));
    setCurrentStep("skills");
  };

  const handleSkillsComplete = (skills) => {
    setData((prev) => ({ ...prev, skills }));
    setCurrentStep("userInfo");
  };

  const handleUserInfoComplete = (userInfo) => {
    setData((prev) => ({ ...prev, userInfo }));
    setCurrentStep("complete");
  };

  const goBack = () => {
    switch (currentStep) {
      case "goal":
        setCurrentStep("account");
        break;
      case "industry":
        setCurrentStep("goal");
        break;
      case "experience":
        setCurrentStep("industry");
        break;
      case "skills":
        if (data.industry === "tech") {
          setCurrentStep("experience");
        } else {
          setCurrentStep("industry");
        }
        break;
      case "userInfo":
        setCurrentStep("skills");
        break;
      default:
        break;
    }
  };

  const getStepLabels = () => {
    const steps = ["Account", "Goal", "Industry"];
    if (data.industry === "tech") {
      steps.push("Experience");
    }
    steps.push("Skills", "Profile");
    return steps;
  };

  const getCurrentStepNumber = () => {
    const stepOrder = getStepLabels();
    const stepsMap = {
      account: "Account",
      goal: "Goal",
      industry: "Industry",
      experience: "Experience",
      skills: "Skills",
      userInfo: "Profile",
    };
    const currentLabel = stepsMap[currentStep];
    const index = stepOrder.indexOf(currentLabel);
    return index >= 0 ? index + 1 : 1;
  };

  const handleBackToProfile = () => {
    completionStartedRef.current = false;
    setCompletionPhase(null);
    setSignupErrorKind(null);
    setError("");
    setCurrentStep("userInfo");
  };

  const runRecoveryCompletion = useCallback(async () => {
    if (!mountedRef.current) return;
    setSubmitting(true);
    setCompletionPhase("pending");
    setSignupErrorKind(null);
    setError("");
    try {
      const payload = dataRef.current;
      const signupBody = buildSignupPayload(payload);
      const storedSessionId = localStorage.getItem("onboardingSessionId");
      const sessionId = storedSessionId ? ensureOnboardingSessionId() : "";
      const postData = sessionId ? { ...signupBody, sessionId } : signupBody;

      const res = await axios.post(`${backendUrl}/api/users`, { data: postData });
      if (!mountedRef.current) return;
      localStorage.removeItem("onboardingSessionId");

      const signInPassword = payload.userInfo?.password || payload.account?.password;
      try {
        await login(res.data.user.email, signInPassword);
        if (!mountedRef.current) return;
        navigate("/dashboard");
      } catch (signInErr) {
        logApiError(signInErr, "Onboarding sign-in after signup failed");
        if (!mountedRef.current) return;
        setCompletionPhase("signInFailed");
      }
    } catch (submitError) {
      logApiError(submitError, "Signup failed");
      if (!mountedRef.current) return;
      const status = submitError?.response?.status;
      const message = String(submitError?.response?.data?.message || "").toLowerCase();
      const isDuplicate =
        status === 409 ||
        message.includes("already exists") ||
        message.includes("duplicate");
      setSignupErrorKind(isDuplicate ? "duplicate" : "generic");
      setCompletionPhase("signupFailed");
      toast.error("Error setting up profile!");
    } finally {
      if (mountedRef.current) setSubmitting(false);
    }
  }, [login, navigate]);

  useEffect(() => {
    if (recoveryOn) return;
    if (currentStep !== "complete") return;

    setError("");
    setCountdown(5);
    const sendData = async () => {
      try {
        const storedSessionId = localStorage.getItem("onboardingSessionId");
        const sessionId = storedSessionId ? ensureOnboardingSessionId() : "";
        const res = await axios.post(`${backendUrl}/api/users`, {
          data: sessionId ? { ...data, sessionId } : data,
        });
        localStorage.removeItem("onboardingSessionId");
        const signInPassword = data.account?.password || data.userInfo?.password;
        login(res.data.user.email, signInPassword);
        setTimeout(() => {
          navigate("/dashboard");
        }, 4000);
      } catch (submitErr) {
        const message =
          submitErr?.response?.data?.message || "Could not finish account setup. Please try again.";
        setError(message);
        toast.error("Error setting up profile!");
        logApiError(submitErr, "Signup failed");
      }
    };

    sendData();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- main parity: run on step only
  }, [currentStep]);

  useEffect(() => {
    if (!recoveryOn) return;
    if (currentStep !== "complete") {
      completionStartedRef.current = false;
      return;
    }
    if (completionStartedRef.current) return;
    completionStartedRef.current = true;
    runRecoveryCompletion();
  }, [currentStep, recoveryOn, runRecoveryCompletion]);

  useEffect(() => {
    if (!error) return;
    if (recoveryOn) return;
    if (countdown === 0) {
      setCurrentStep("userInfo");
      return;
    }
    const timer = setTimeout(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearTimeout(timer);
  }, [countdown, error, recoveryOn]);

  if (currentStep === "complete") {
    if (recoveryOn) {
      if (completionPhase === "signupFailed") {
        return (
          <div className="min-h-screen flex items-center justify-center p-6">
            <div role="alert" className="text-center max-w-lg text-red-600">
              {signupErrorKind === "duplicate" ? (
                <>
                  <p>Email or username already exists.</p>
                  <p className="mt-4">
                    <Link to="/login" className="text-blue-700 underline hover:text-blue-900">
                      Sign in
                    </Link>
                  </p>
                </>
              ) : (
                <p>We could not finish setting up your account. Please check your details and try again.</p>
              )}
              <button
                type="button"
                onClick={handleBackToProfile}
                className="mt-6 inline-flex items-center justify-center rounded-lg bg-blue-600 px-8 py-3 text-white font-semibold hover:bg-blue-700"
              >
                Back to profile
              </button>
            </div>
          </div>
        );
      }
      if (completionPhase === "signInFailed") {
        return (
          <div className="min-h-screen flex items-center justify-center p-6">
            <div className="text-center max-w-lg">
              <p>Your account was created. Sign in to continue.</p>
              <p className="mt-4">
                <Link to="/login" className="text-blue-700 underline hover:text-blue-900">
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        );
      }
      return (
        <div className="min-h-screen flex items-center justify-center p-6">
          <p role="status" className="text-lg text-gray-800">
            {submitting ? "Setting up your profile…" : "Setting up your profile…"}
          </p>
        </div>
      );
    }

    return (
      <div>
        {error ? (
          <div className="text-1xl text-red-500">
            Error setting up profile: {error} <br />
            Redirecting in {countdown} seconds...
          </div>
        ) : (
          <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
            <div className="text-center max-w-2xl">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
              <h1 className="mb-4 text-gray-900">Welcome to FindVirtual.me!</h1>
              <p className="text-gray-600 mb-8">
                Your profile is all set up! You can now start building your presence and connecting with opportunities.
              </p>
              <OnboardingProfileSummary data={data} className="mb-8" />
              <button
                type="button"
                onClick={() => navigate("/dashboard")}
                className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-8 py-3 text-white font-semibold hover:bg-blue-700"
              >
                Go to dashboard
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`min-h-screen bg-gray-50 p-6 ${usesStickyFooter ? "pb-32" : ""}`}
      data-cy="onboarding-container"
    >
      <div className="max-w-6xl mx-auto">
        <ProgressBar
          currentStep={getCurrentStepNumber()}
          totalSteps={getStepLabels().length}
          stepLabels={getStepLabels()}
        />
        <div className="mt-12">
          {currentStep === "account" && (
            <div data-cy="step-account">
              <OnboardingAccountStep formId="onboarding-account-form" onComplete={handleAccountComplete} />
            </div>
          )}
          {currentStep === "goal" && (
            <div data-cy="step-goal">
              <GoalSelection onSelect={handleGoalSelect} />
            </div>
          )}
          {currentStep === "industry" && (
            <div data-cy="step-industry">
              <IndustrySelection onSelect={handleIndustrySelect} onBack={goBack} isBusinessGoal={isBusinessGoal} />
            </div>
          )}
          {currentStep === "experience" && (
            <div data-cy="step-experience">
              <ExperienceSelection onSelect={handleExperienceSelect} onBack={goBack} />
            </div>
          )}
          {currentStep === "skills" && (
            <div data-cy="step-skills">
              <SkillsSelection
                onComplete={handleSkillsComplete}
                onBack={goBack}
                industry={data.industry || undefined}
                hideInlineNav
              />
            </div>
          )}
          {currentStep === "userInfo" && (
            <div data-cy="step-userInfo">
              <UserInfoForm
                formId="onboarding-user-form"
                hideInlineActions
                account={data.account}
                initialUserInfo={recoveryOn ? data.userInfo : null}
                isBusinessGoal={isBusinessGoal}
                onComplete={handleUserInfoComplete}
                onBack={goBack}
              />
            </div>
          )}
        </div>
      </div>
      {currentStep === "account" ? (
        <OnboardingStickyActions
          primaryLabel="Continue"
          primaryFormId="onboarding-account-form"
          primaryType="submit"
        />
      ) : null}
      {currentStep === "skills" ? (
        <OnboardingStickyActions
          onBack={goBack}
          primaryLabel="Continue"
          primaryType="button"
          primaryDataCy="skills-continue"
          onPrimaryClick={() => {
            document.querySelector("[data-cy=skills-continue-hidden]")?.click();
          }}
        />
      ) : null}
      {currentStep === "userInfo" ? (
        <OnboardingStickyActions
          onBack={goBack}
          primaryLabel="Complete Setup"
          primaryFormId="onboarding-user-form"
          primaryType="submit"
        />
      ) : null}
    </div>
  );
}