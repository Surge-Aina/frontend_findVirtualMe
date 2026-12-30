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
import { useNavigate } from "react-router-dom";
import { AuthContext } from "@/shared/context/AuthContext";
import { isOnboardingCompletionRecoveryEnabled } from "@/shared/config/onboardingCompletionRecovery";
import { clearOnboardingCompletionRecovery, readOnboardingCompletionRecovery, writeOnboardingCompletionRecovery } from "@/shared/utils/onboardingCompletionRecovery";
import { ensureOnboardingSessionId } from "@/shared/utils/onboardingSession";
import { logApiError } from "@/shared/api/safeLog";

const EMPTY_ONBOARDING_DATA = { goal: null, industry: null, experience: null, skills: [], userInfo: null, account: null, file: null };
function loadInitialOnboardingState() {
  if (!isOnboardingCompletionRecoveryEnabled()) return { currentStep: "account", data: { ...EMPTY_ONBOARDING_DATA } };
  const restored = readOnboardingCompletionRecovery();
  if (!restored) return { currentStep: "account", data: { ...EMPTY_ONBOARDING_DATA } };
  return { currentStep: restored.currentStep, data: { ...EMPTY_ONBOARDING_DATA, ...restored.data } };
}

// main onboarding flow component
const backendUrl = import.meta.env.VITE_BACKEND_API;
export default function OnboardingFlow() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [countdown, setCountdown] = useState(5);
  const initialState = loadInitialOnboardingState();
  // track which step the user is on
  const [currentStep, setCurrentStep] = useState(initialState.currentStep);
  const { login } = useContext(AuthContext);

  // store all user input data for onboarding
  const [data, setData] = useState(initialState.data);
  const [submitting, setSubmitting] = useState(false);
  const dataRef = useRef(data);
  dataRef.current = data;
  const completionStartedRef = useRef(false);

  const isBusinessGoal = data.goal === "grow-business";
  const usesStickyFooter = ["account", "userInfo", "skills"].includes(currentStep);

  /* 
  ** Version that was skipping to user info from file upload:
  **
  // handle selection of main goal
  const handleGoalSelect = (goal) => {
    setData((prev) => ({ ...prev, goal }));
    // if user is a business, skip to complete
   /
    if (data.file) {
      // If file uploaded, skip directly to user info
      setCurrentStep("userInfo");
    } else {
      // Normal path
      if (goal === "grow-business") {
        setCurrentStep("userInfo");
      } else {
        setCurrentStep("industry");
      }
    }
      
  };

   const handleFileUpload = (file) => {
    setData((prev) => ({ ...prev, file }));
    // set in auth context so it's available after login/navigation
    if (typeof setPendingFile === "function") setPendingFile(file);
    setCurrentStep("userInfo"); // skip straight ahead
  };
  */
  const handleAccountComplete = (account) => {
    setData((prev) => ({ ...prev, account }));
    setCurrentStep("goal");
  };

  const handleGoalSelect = (goal) => {
    setData((prev) => ({ ...prev, goal }));
    setCurrentStep("industry");
  };

  // handle selection of industry
  const handleIndustrySelect = (industry) => {
    setData((prev) => ({ ...prev, industry }));
    // if tech, show experience step, else go to skills
    if (industry === "tech") {
      setCurrentStep("experience");
    } else {
      setCurrentStep("skills");
    }
  };

  // selection of experience level
  const handleExperienceSelect = (experience) => {
    setData((prev) => ({ ...prev, experience }));
    setCurrentStep("skills");
  };

  // completion of skills selection
  const handleSkillsComplete = (skills) => {
    setData((prev) => ({ ...prev, skills }));
    setCurrentStep("userInfo");
  };

  // completion of user info form
  const handleUserInfoComplete = (userInfo) => {
    setData((prev) => ({ ...prev, userInfo }));
    setCurrentStep("complete");
  };

  // go back to previous step depending on current step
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

  // get the labels for each step to show in progress bar
  const getStepLabels = () => {
    const steps = ["Account", "Goal", "Industry"];
    if (data.industry === "tech") {
      steps.push("Experience");
    }
    steps.push("Skills", "Profile");
    return steps;
  };

  // get the current step number for progress bar
  // const getCurrentStepNumber = () => {
  //   const steps = ["goal", "industry", "experience", "skills", "userInfo"];
  //   let stepIndex = steps.indexOf(currentStep) + 1;
  //   // adjust for skipped steps
  //   if (data.goal === "grow-business" && currentStep === "userInfo") return 2;
  //   if (data.industry !== "tech" && currentStep === "skills") stepIndex -= 1;
  //   if (data.industry !== "tech" && currentStep === "userInfo") stepIndex -= 1;
  //   return stepIndex;
  // };

  // get the current step number for progress bar
  const getCurrentStepNumber = () => {
    const stepOrder = getStepLabels(); // always stay aligned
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

  const completeOnboarding = useCallback(async () => {
    setSubmitting(true);
    setError("");
    try {
      const payload = dataRef.current;
      const storedSessionId = localStorage.getItem("onboardingSessionId");
      const sessionId = storedSessionId ? ensureOnboardingSessionId() : "";
      const res = await axios.post(`${backendUrl}/api/users`, {
        data: sessionId ? { ...payload, sessionId } : payload,
      });
      localStorage.removeItem("onboardingSessionId");
      if (isOnboardingCompletionRecoveryEnabled()) clearOnboardingCompletionRecovery();
      const signInPassword = payload.account?.password || payload.userInfo?.password;
      login(res.data.user.email, signInPassword);
      setTimeout(() => navigate("/dashboard"), 4000);
    } catch (submitError) {
      const message =
        submitError?.response?.data?.message || "Could not finish account setup. Please try again.";
      setError(message);
      toast.error("Error setting up profile!");
      logApiError(submitError, "Signup failed");
      if (!isOnboardingCompletionRecoveryEnabled()) setCountdown(5);
    } finally {
      setSubmitting(false);
    }
  }, [login, navigate]);

  useEffect(() => {
    if (!isOnboardingCompletionRecoveryEnabled()) return;
    writeOnboardingCompletionRecovery({ currentStep, data });
  }, [currentStep, data]);

  //send data to backend when they finish onboarding
  useEffect(() => {
    if (currentStep !== "complete") {
      completionStartedRef.current = false;
      return;
    }
    if (completionStartedRef.current) return;
    completionStartedRef.current = true;
    setError("");
    if (!isOnboardingCompletionRecoveryEnabled()) setCountdown(5);
    completeOnboarding();
  }, [currentStep, completeOnboarding]);

  useEffect(() => {
    if (!error) return;
    if (isOnboardingCompletionRecoveryEnabled()) return;
    if (countdown === 0) {
      setCurrentStep("userInfo");
      return;
    }
    const timer = setTimeout(() => setCountdown((prev) => prev - 1), 1000);
    return () => clearTimeout(timer);
  }, [countdown, error]);

  // show completion screen if onboarding is done
  if (currentStep === "complete") {
    return (
      <div>
        {error ? (
          <div className="text-1xl text-red-500" role="alert">
            Error setting up profile: {error} <br />
            {isOnboardingCompletionRecoveryEnabled() ? (
              <div className="mt-6 flex flex-col items-center gap-3">
                <button type="button" onClick={() => completeOnboarding()} disabled={submitting} className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-8 py-3 text-white font-semibold hover:bg-blue-700 disabled:opacity-60">{submitting ? "Retrying…" : "Try again"}</button>
                <button type="button" onClick={() => { setError(""); setCurrentStep("userInfo"); }} className="text-blue-700 underline hover:text-blue-900">Edit profile</button>
              </div>
            ) : (
              <>Redirecting in {countdown} seconds...</>
            )}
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
                {/* {data.goal === "grow-business"
                  ? "Redirecting you to the business dashboard..."
                  : "Your profile is all set up! You can now start building your presence and connecting with opportunities."} */}
                Your profile is all set up! You can now start building your presence and connecting with opportunities.
              </p>
              {/* show profile summary if not a business user */}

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

  // render onboarding steps and progress bar
  return (
    <div
      className={`min-h-screen bg-gray-50 p-6 ${usesStickyFooter ? "pb-32" : ""}`}
      data-cy="onboarding-container"
    >
      <div className="max-w-6xl mx-auto">
        {/* show progress bar at the top */}
        <ProgressBar
          currentStep={getCurrentStepNumber()}
          totalSteps={getStepLabels().length}
          stepLabels={getStepLabels()}
        />
        <div className="mt-12">
          {/* show goal selection step */}
          {currentStep === "account" && (
            <div data-cy="step-account">
              <OnboardingAccountStep
                formId="onboarding-account-form"
                onComplete={handleAccountComplete}
              />
            </div>
          )}
          {currentStep === "goal" && (
            <div data-cy="step-goal">
              <GoalSelection onSelect={handleGoalSelect} />
            </div>
          )}
          {/* show industry selection step */}
          {currentStep === "industry" && (
            <div data-cy="step-industry">
              {" "}
              <IndustrySelection
                onSelect={handleIndustrySelect}
                onBack={goBack}
                isBusinessGoal={isBusinessGoal}
              />
            </div>
          )}
          {/* show experience selection step */}
          {currentStep === "experience" && (
            <div data-cy="step-experience">
              {" "}
              <ExperienceSelection onSelect={handleExperienceSelect} onBack={goBack} />{" "}
            </div>
          )}
          {/* show skills selection step */}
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
          {/* show user info form step */}
          {currentStep === "userInfo" && (
            <div data-cy="step-userInfo">
              {" "}
              <UserInfoForm
                formId="onboarding-user-form"
                hideInlineActions
                account={data.account}
                initialUserInfo={data.userInfo}
                isBusinessGoal={isBusinessGoal}
                onComplete={handleUserInfoComplete}
                onBack={goBack}
              />{" "}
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
