import React, { useContext, useRef, useState } from "react";
import { AuthContext } from "@/shared/context/AuthContext.jsx";
import { logPortfolioAction } from "@/shared/utils/portfolioEditLogger";
import { toast } from "react-toastify";
import axiosAuth from "@/shared/api/axiosAuth.js";
import { logApiError } from "@/shared/api/safeLog";
import { portfolioApi } from "@/shared/api/portfolioApi.js";
import { useNavigate } from "react-router-dom";
import { isOnboardingSignupTemplatesA11yEnabled } from "@/shared/config/onboardingSignupTemplatesA11y";

function resolvePortfolioTitle(user) {
  const business = String(user?.businessName || "").trim();
  if (business) return business;
  if (user?.firstName && user?.lastName) {
    return `${user.firstName} ${user.lastName}`.trim();
  }
  return user?.name || "My portfolio";
}

function friendlyPortfolioCreateError(error) {
  const code = error?.response?.data?.code;
  if (code === "PLAN_LIMIT") {
    return (
      error?.response?.data?.error ||
      error?.response?.data?.message ||
      "You've reached your plan limit for portfolios. Upgrade your plan to create more."
    );
  }
  return "Could not create portfolio. Please try again.";
}

function rawPortfolioCreateError(error, fallback = "Could not create portfolio") {
  return (
    error.response?.data?.error ||
    error.response?.data?.message ||
    error.message ||
    fallback
  );
}

export default function PortfolioTemplateOptions() {
  const [creatingHealthcare, setCreatingHealthcare] = useState(false);
  const [creatingHandyman, setCreatingHandyman] = useState(false);
  const [creatingDataScientist, setCreatingDataScientist] = useState(false);
  const [creatingAgentPortfolio, setCreatingAgentPortfolio] = useState(false);
  const [creatingProjectManager, setCreatingProjectManager] = useState(false);
  const { user, refreshUser } = useContext(AuthContext);

  const navigate = useNavigate();
  const a11yOn = isOnboardingSignupTemplatesA11yEnabled();
  const clickLockRef = useRef(false);

  const reportCreateError = (error, logLabel, fallback) => {
    logApiError(error, logLabel);
    toast.error(a11yOn ? friendlyPortfolioCreateError(error) : rawPortfolioCreateError(error, fallback));
  };

  // ✅ Helper to count healthcare portfolios
  const getHealthcarePortfolioCount = () => {
    if (!user || !user.portfolios) return 0;
    return user.portfolios.filter((p) => p.portfolioType === "Healthcare").length;
  };

  const handleCardClick = async (index) => {
    if (a11yOn && clickLockRef.current) return;
    if (a11yOn) clickLockRef.current = true;

    try {
    switch (index) {
      case 0: {
        try {
          if (a11yOn) setCreatingProjectManager(true);
          const token = localStorage.getItem("token");
          if (!token) {
            toast.error("Please log in to create a portfolio");
            navigate("/login");
            return;
          }

          const title = resolvePortfolioTitle(user);
          const businessName = String(user?.businessName || "").trim();

          const createRes = await portfolioApi.create("projectManager", {
            title,
            ...(businessName ? { businessName } : {}),
          });

          const created = createRes.data?.portfolio;
          const id = created?._id;
          if (!id) {
            throw new Error(createRes.data?.error || "No portfolio returned");
          }

          try {
            const response = await axiosAuth.patch("/api/users/portfolio-id", {
              portfolioId: id,
              portfolioType: "ProjectManager",
              isPublic: false,
            });
            if (response.status === 200) {
              toast.success("Portfolio created and linked to your account");
            }
          } catch (linkErr) {
            logApiError(linkErr, "Link portfolio failed");
            toast.success("Portfolio created");
          }

          navigate(`/portfolios/view/${id}/edit`);
        } catch (error) {
          reportCreateError(error, "Create portfolio failed", "Could not create portfolio");
        } finally {
          if (a11yOn) setCreatingProjectManager(false);
        }
        break;
      }

      case 2: {
        try {
          setCreatingHandyman(true);
          const token = localStorage.getItem("token");
          if (!token) {
            toast.error("Please log in to create a portfolio");
            navigate("/login");
            return;
          }

          const title = resolvePortfolioTitle(user);
          const businessName = String(user?.businessName || "").trim();

          const createRes = await portfolioApi.create("handyman", {
            title,
            ...(businessName ? { businessName } : {}),
            socialLinks: {},
          });

          const created = createRes.data?.portfolio;
          const id = created?._id;
          if (!id) {
            throw new Error(createRes.data?.error || "No portfolio returned");
          }

          try {
            const response = await axiosAuth.patch("/api/users/portfolio-id", {
              portfolioId: id,
              portfolioType: "Handyman",
              isPublic: false,
            });
            if (response.status === 200) {
              toast.success("Handyman portfolio created and linked to your account");
            }
          } catch (linkErr) {
            logApiError(linkErr, "Link portfolio failed");
            toast.success("Handyman portfolio created");
          }

          const sessionId = localStorage.getItem("onboardingSessionId") || `session_${Date.now()}`;
          await logPortfolioAction("created", {
            sessionId: sessionId,
            userId: user?.id || user?._id || "anonymous",
            portfolioID: id,
            portfolioType: "handyman",
            name: user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : user?.name || null,
            email: user?.email || null,
          });

          navigate(`/portfolios/view/${id}/edit`);
        } catch (error) {
          reportCreateError(error, "Create handyman portfolio failed", "Could not create portfolio");
        } finally {
          setCreatingHandyman(false);
        }
        break;
      }

      case 3: {
        try {
          setCreatingDataScientist(true);
          const token = localStorage.getItem("token");
          if (!token) {
            toast.error("Please log in to create a portfolio");
            navigate("/login");
            return;
          }

          const title =
            user?.firstName && user?.lastName
              ? `${user.firstName} ${user.lastName}`.trim()
              : user?.name || "My data science portfolio";

          const createRes = await portfolioApi.create("dataScientist", {
            title,
            socialLinks: {},
          });

          const created = createRes.data?.portfolio;
          const id = created?._id;
          if (!id) {
            throw new Error(createRes.data?.error || "No portfolio returned");
          }

          try {
            const response = await axiosAuth.patch("/api/users/portfolio-id", {
              portfolioId: id,
              portfolioType: "DataScientist",
              isPublic: false,
            });
            if (response.status === 200) {
              toast.success("Data science portfolio created and linked to your account");
            }
          } catch (linkErr) {
            logApiError(linkErr, "Link portfolio failed");
            toast.success("Data science portfolio created");
          }

          const sessionId = localStorage.getItem("onboardingSessionId") || `session_${Date.now()}`;
          await logPortfolioAction("created", {
            sessionId: sessionId,
            userId: user?.id || user?._id || "anonymous",
            portfolioID: id,
            portfolioType: "dataScientist",
            name: user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : user?.name || null,
            email: user?.email || null,
          });

          navigate(`/portfolios/view/${id}/edit`);
        } catch (error) {
          reportCreateError(error, "Create data science portfolio failed", "Could not create portfolio");
        } finally {
          setCreatingDataScientist(false);
        }
        break;
      }

      case 4: {
        try {
          setCreatingAgentPortfolio(true);
          const token = localStorage.getItem("token");
          if (!token) {
            toast.error("Please log in to create a portfolio");
            navigate("/login");
            return;
          }
          navigate("/portfolios/create/ai", { state: { source: "onboarding" } });
        } catch (error) {
          reportCreateError(error, "Open AI portfolio creator failed", "Could not open AI portfolio creator");
        } finally {
          setCreatingAgentPortfolio(false);
        }
        break;
      }

      case 1: // ✅ Healthcare Professional - UPDATED
        try {
          setCreatingHealthcare(true);
          const token = localStorage.getItem("token");

          if (!token) {
            toast.error("Please log in to create a healthcare portfolio");
            navigate("/login");
            return;
          }

          const currentCount = getHealthcarePortfolioCount();

          toast.info("Creating your healthcare practice website...");

          const portfolioTitle =
            user?.firstName && user?.lastName
              ? `${user.firstName} ${user.lastName} — Practice`
              : `Healthcare Portfolio #${currentCount + 1}`;

          const createRes = await portfolioApi.create("healthcare", {
            title: portfolioTitle,
            socialLinks: {},
          });

          const created = createRes.data?.portfolio;
          const practiceId = created?._id;

          if (!practiceId) {
            throw new Error(createRes.data?.error || "No portfolio returned from server");
          }

          try {
            const portfolioResponse = await axiosAuth.patch("/api/users/portfolio-id", {
              portfolioId: practiceId,
              portfolioType: "Healthcare",
              isPublic: false,
              portfolioName: portfolioTitle,
            });

            if (portfolioResponse.status === 200) {
              toast.success("Healthcare portfolio linked to your account");
            } else {
              toast.warning("Portfolio created but linking had issues");
            }
          } catch (linkError) {
            logApiError(linkError, "Link healthcare portfolio failed");
            toast.error("Portfolio created but could not link to your account");
          }

          if (a11yOn) {
            try {
              await refreshUser();
            } catch (refreshErr) {
              logApiError(refreshErr, "Refresh user after healthcare portfolio create failed");
            }
          } else {
            await refreshUser();
          }

          toast.success("Healthcare portfolio created successfully!");

          try {
            const sessionId = localStorage.getItem("onboardingSessionId") || `session_${Date.now()}`;
            await logPortfolioAction("created", {
              sessionId: sessionId,
              userId: user?.id || user?._id || "anonymous",
              portfolioID: practiceId,
              portfolioType: "Healthcare",
              name: `${user.firstName} ${user.lastName}`,
              email: user.email,
            });
          } catch (logError) {
            logApiError(logError, "Log portfolio action failed");
          }

          navigate(`/portfolios/view/${practiceId}/edit`);
          
        } catch (error) {
          reportCreateError(error, "Create healthcare portfolio failed", "Could not create healthcare portfolio");

          // If authentication error, redirect to login
          if (error.message.includes("Authentication required")) {
            toast.info("Please log in to create a healthcare portfolio");
            navigate("/login");
          }
        } finally {
          setCreatingHealthcare(false);
        }
        break;

      default:
        toast.info("Template coming soon!");
    }

    // ✅ Refresh user data to get updated portfolios
    if (a11yOn) {
      try {
        await refreshUser();
      } catch (refreshErr) {
        logApiError(refreshErr, "Refresh user after portfolio template selection failed");
      }
    } else {
      await refreshUser();
    }
    } finally {
      if (a11yOn) {
        clickLockRef.current = false;
      }
    }
  };

  const portfolioTemplates = [
    {
      name: "Product Manager",
      description: "Showcase your product management skills, roadmaps, and project successes.",
    },
    {
      name: "Healthcare Professional",
      description:
        "Showcase your qualifications, specialties, and patient testimonials. You can create multiple practices!",
      badge: getHealthcarePortfolioCount() > 0 ? `${getHealthcarePortfolioCount()} Created` : null,
    },
    {
      name: "Handyman / Local Repair Services",
      description: "Demonstrate your skills, previous jobs, and customer testimonials.",
    },
    {
      name: "Data Scientist",
      description: "Highlight your analysis, modeling, projects, and dashboards in a terminal-inspired layout.",
    },
    {
      name: "AI Portfolio Creator",
      description: "Describe the portfolio you want and generate an editable block-based portfolio from your prompt.",
    },
  ];

  const cards = [
    { bg: "bg-slate-600 border-slate-900", text: "text-slate-100" },
    { bg: "bg-slate-500 border-slate-700", text: "text-slate-100" },
    { bg: "bg-slate-400 border-slate-600", text: "text-slate-100" },
    { bg: "bg-slate-300 border-slate-500", text: "text-slate-800" },
    { bg: "bg-slate-200 border-slate-400", text: "text-slate-800" },
    { bg: "bg-slate-100 border-slate-300", text: "text-slate-800" },
  ];

  if (!a11yOn && (creatingHealthcare || creatingHandyman || creatingDataScientist || creatingAgentPortfolio)) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white/90 backdrop-blur-sm">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <h2 className="text-lg font-semibold text-slate-700 animate-pulse">
          {creatingHandyman
            ? "Creating your handyman portfolio..."
            : creatingDataScientist
              ? "Creating your data science portfolio..."
              : creatingAgentPortfolio
                ? "Opening AI portfolio creator..."
                : "Creating your healthcare practice..."}
        </h2>
        <p className="text-slate-500 text-sm mt-2">
          {creatingHandyman
            ? "Setting up your services and contact sections..."
            : creatingDataScientist
              ? "Setting up sections, charts, and your contact block..."
              : creatingAgentPortfolio
                ? "Getting your prompt-based creator ready..."
                : "Setting up your professional healthcare website..."}
        </p>
      </div>
    );
  }

  if (a11yOn && (creatingHealthcare || creatingHandyman || creatingDataScientist || creatingAgentPortfolio || creatingProjectManager)) {
    const overlayTitle = creatingProjectManager
      ? "Creating your product manager portfolio..."
      : creatingHandyman
        ? "Creating your handyman portfolio..."
        : creatingDataScientist
          ? "Creating your data science portfolio..."
          : creatingAgentPortfolio
            ? "Opening AI portfolio creator..."
            : "Creating your healthcare practice...";
    const overlayDetail = creatingProjectManager
      ? "Setting up your project sections..."
      : creatingHandyman
        ? "Setting up your services and contact sections..."
        : creatingDataScientist
          ? "Setting up sections, charts, and your contact block..."
          : creatingAgentPortfolio
            ? "Getting your prompt-based creator ready..."
            : "Setting up your professional healthcare website...";

    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-white/90 backdrop-blur-sm">
        <div role="status" className="flex flex-col items-center text-center px-6">
          <div
            className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4"
            aria-hidden="true"
          />
          <h2 className="text-lg font-semibold text-slate-800 motion-safe:animate-pulse">{overlayTitle}</h2>
          <p className="text-slate-600 text-sm mt-2">{overlayDetail}</p>
        </div>
      </div>
    );
  }

  if (!a11yOn) {
    return (
      <div className="pt-10">
        <h1 className="text-gray-900 text-2xl font-bold mb-6">Choose a Template</h1>
        {portfolioTemplates.map((template, index) => {
          const style = cards[index % cards.length];
          return (
            <div
              key={index}
              className={`mb-3 rounded-lg p-6 border ${style.bg} hover:shadow-md transition-shadow transition-transform duration-300 cursor-pointer hover:scale-105 relative`}
              onClick={() => handleCardClick(index)}
            >
              <div className={`font-semibold ${style.text} mb-2`}>
                {template.name}
                {template.badge && (
                  <span className="ml-2 text-xs bg-blue-500 text-white px-2 py-1 rounded-full">{template.badge}</span>
                )}
              </div>
              <div className={`${style.text} text-opacity-70`}>{template.description}</div>
            </div>
          );
        })}
      </div>
    );
  }

  const templateButtonClass =
    "mb-3 rounded-lg p-6 border bg-slate-700 border-slate-900 text-white hover:shadow-md transition-shadow cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 motion-safe:hover:scale-105 motion-safe:transition-transform motion-safe:duration-300 motion-reduce:hover:scale-100 motion-reduce:transition-none w-full text-left relative";

  return (
    <div className="pt-10">
      <h1 className="text-gray-900 text-2xl font-bold mb-6">Choose a Template</h1>
      {portfolioTemplates.map((template, index) => (
        <button
          key={index}
          type="button"
          className={templateButtonClass}
          onClick={() => handleCardClick(index)}
        >
          <div className="font-semibold text-white mb-2">
            {template.name}
            {template.badge && (
              <span className="ml-2 text-xs bg-blue-500 text-white px-2 py-1 rounded-full">{template.badge}</span>
            )}
          </div>
          <div className="text-white/80">{template.description}</div>
        </button>
      ))}
    </div>
  );
}