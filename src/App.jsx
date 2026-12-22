import React, { useState } from "react";
import { Routes, Route, Navigate, Outlet, useLocation } from "react-router-dom";
import Layout from "@/shared/components/Layout";
import About from "@/features/landing/About";
import Tip from "@/shared/components/Tip";
import Footer from "@/shared/components/Footer";
import "./App.css";
import SignUp from "@/features/auth/SignUp";
import Login from "@/features/auth/Login";
import { RouteAwareErrorBoundary } from "@/shared/components/ErrorBoundary";
import CookieConsent from "@/shared/components/CookieConsent";
import CookieSettings from "@/shared/components/CookieSettings";
import TelemetryVisit from "@/shared/components/TelemetryVisit";
import FloatingHelpButton from "@/shared/components/FloatingHelpButton";
import { VendorProvider } from "@/features/portfolios/_legacy/local-vendor/context/VendorContext.jsx";
import { isAccountTeamsEnabled } from "@/shared/config/accountTeams";
import { PortfolioProvider } from "@/shared/context/PortfolioContext.jsx";
import { BusinessAdminAppRoutes } from "@/features/business-admin/BusinessAdminRoutes.jsx";
import { SuspenseRoute } from "@/app/SuspenseRoute";
import * as P from "@/app/lazyPages";

function WidgetOverlayWrapper() {
  return (
    <>
      <SuspenseRoute>
        <P.WidgetOverlay />
      </SuspenseRoute>
      <Outlet />
    </>
  );
}

function LazyHealthcare({ children }) {
  return (
    <SuspenseRoute>
      <P.ProtectedHealthcareRoute>{children}</P.ProtectedHealthcareRoute>
    </SuspenseRoute>
  );
}

export default function App() {
  const [adminRequested, setAdminRequested] = useState(false);
  const location = useLocation();
  const isPortfolioWithOwnFooter =
    location.pathname.startsWith("/portfolios/ProjectManager") ||
    location.pathname.startsWith("/portfolios/handyman") ||
    location.pathname.startsWith("/portfolios/healthcare/") ||
    location.pathname.startsWith("/portfolios/view/");

  const handleGetStarted = () => {
    // Show tip/suggestion for plus button
  };

  const handleRequestAdmin = () => {
    setAdminRequested(true);
  };

  return (
    <Layout>
      <RouteAwareErrorBoundary>
        <Routes>
          <Route path="/" element={<About onGetStarted={handleGetStarted} />} />
          <Route
            path="/dashboard"
            element={
              <SuspenseRoute>
                <P.Dashboard onRequestAdmin={handleRequestAdmin} />
              </SuspenseRoute>
            }
          />
          {BusinessAdminAppRoutes()}
          <Route
            path="/team"
            element={
              <SuspenseRoute>
                <P.TeamPage />
              </SuspenseRoute>
            }
          />
          <Route
            path="/invite/accept"
            element={
              <SuspenseRoute>
                <P.InviteAcceptPage />
              </SuspenseRoute>
            }
          />
          <Route
            path="/developer"
            element={
              <SuspenseRoute>
                <P.DeveloperApiKeysPage />
              </SuspenseRoute>
            }
          />
          <Route
            path="/developer/webhooks"
            element={
              <SuspenseRoute>
                <P.WebhooksPage />
              </SuspenseRoute>
            }
          />
          <Route
            path="/developer/apps"
            element={
              <SuspenseRoute>
                <P.DeveloperAppsPage />
              </SuspenseRoute>
            }
          />
          <Route
            path="/integrations"
            element={
              <SuspenseRoute>
                <P.IntegrationsPage />
              </SuspenseRoute>
            }
          />
          <Route
            path="/integrations/apps/:slug"
            element={
              <SuspenseRoute>
                <P.AppDetailPage />
              </SuspenseRoute>
            }
          />
          <Route
            path="/oauth/consent"
            element={
              <SuspenseRoute>
                <P.OAuthConsentPage />
              </SuspenseRoute>
            }
          />
          <Route
            path="/developers"
            element={
              <SuspenseRoute>
                <P.DeveloperPortalLayout />
              </SuspenseRoute>
            }
          >
            <Route
              index
              element={
                <SuspenseRoute>
                  <P.GettingStartedPage />
                </SuspenseRoute>
              }
            />
            <Route
              path="auth"
              element={
                <SuspenseRoute>
                  <P.AuthDocsPage />
                </SuspenseRoute>
              }
            />
            <Route
              path="docs/*"
              element={
                <SuspenseRoute>
                  <P.ApiReferencePage />
                </SuspenseRoute>
              }
            />
            <Route path="reference" element={<Navigate to="/developers/docs" replace />} />
            <Route
              path="mcp"
              element={
                <SuspenseRoute>
                  <P.McpDocsPage />
                </SuspenseRoute>
              }
            />
            <Route
              path="connect-ai"
              element={
                <SuspenseRoute>
                  <P.ConnectYourAiPage />
                </SuspenseRoute>
              }
            />
            <Route
              path="webhooks"
              element={
                <SuspenseRoute>
                  <P.WebhookDocsPage />
                </SuspenseRoute>
              }
            />
            <Route
              path="oauth"
              element={
                <SuspenseRoute>
                  <P.OAuthDocsPage />
                </SuspenseRoute>
              }
            />
          </Route>
          <Route path="/signup" element={<SignUp />} />
          <Route path="/login" element={<Login />} />
          {isAccountTeamsEnabled() ? (
            <Route
              path="/admin/login"
              element={
                <SuspenseRoute>
                  <P.SuperAdminLogin />
                </SuspenseRoute>
              }
            />
          ) : null}
          <Route
            path="/pricing"
            element={
              <SuspenseRoute>
                <P.PricingPage />
              </SuspenseRoute>
            }
          />
          <Route
            path="/examples"
            element={
              <SuspenseRoute>
                <P.ExamplePortfolios />
              </SuspenseRoute>
            }
          />
          <Route
            path="/contact"
            element={
              <SuspenseRoute>
                <P.ContactPage />
              </SuspenseRoute>
            }
          />
          <Route
            path="/auth/baggleme"
            element={
              <SuspenseRoute>
                <P.BagglemeAuthHandoff />
              </SuspenseRoute>
            }
          />
          <Route
            path="/occupations"
            element={
              <SuspenseRoute>
                <P.Occupations />
              </SuspenseRoute>
            }
          />
          <Route
            path="/mvp/*"
            element={
              <SuspenseRoute>
                <P.EmailMvpApp />
              </SuspenseRoute>
            }
          />
          <Route
            path="/payment"
            element={
              <SuspenseRoute>
                <P.Payment />
              </SuspenseRoute>
            }
          />
          <Route
            path="/success"
            element={
              <SuspenseRoute>
                <P.SuccessPage />
              </SuspenseRoute>
            }
          />
          <Route
            path="/privacy"
            element={
              <SuspenseRoute>
                <P.PrivacyPolicyPage />
              </SuspenseRoute>
            }
          />
          <Route
            path="/terms"
            element={
              <SuspenseRoute>
                <P.TermsOfServicePage />
              </SuspenseRoute>
            }
          />
          <Route
            path="/support"
            element={
              <SuspenseRoute>
                <P.ITForm />
              </SuspenseRoute>
            }
          />
          <Route
            path="/onboarding"
            element={
              <SuspenseRoute>
                <P.OnboardingFlow />
              </SuspenseRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <SuspenseRoute>
                <P.UserProfile />
              </SuspenseRoute>
            }
          />
          <Route
            path="/portfolios"
            element={
              <SuspenseRoute>
                <P.ExamplePortfolios />
              </SuspenseRoute>
            }
          />
          <Route
            path="/portfolios/create/ai"
            element={
              <SuspenseRoute>
                <P.AiPortfolioCreatorPage />
              </SuspenseRoute>
            }
          />
          <Route
            path="/portfolios/view"
            element={
              <PortfolioProvider>
                <WidgetOverlayWrapper />
              </PortfolioProvider>
            }
          >
            <Route
              path=":id"
              element={
                <SuspenseRoute>
                  <P.PortfolioRenderer />
                </SuspenseRoute>
              }
            />
            <Route
              path=":id/edit"
              element={
                <SuspenseRoute>
                  <P.PortfolioEditor />
                </SuspenseRoute>
              }
            />
          </Route>
          <Route
            path="/portfolios/ProjectManager"
            element={
              <PortfolioProvider>
                <WidgetOverlayWrapper />
              </PortfolioProvider>
            }
          >
            <Route
              path=":id"
              element={
                <SuspenseRoute>
                  <P.PortfolioPage />
                </SuspenseRoute>
              }
            />
          </Route>
          <Route
            path="/itadmin/logs"
            element={
              <SuspenseRoute>
                <P.AdminRoute>
                  <P.PortfolioEditLogViewer />
                </P.AdminRoute>
              </SuspenseRoute>
            }
          />
          <Route
            path="/itadmin/ticketing-system"
            element={
              <SuspenseRoute>
                <P.AdminRoute>
                  <P.TicketingPage />
                </P.AdminRoute>
              </SuspenseRoute>
            }
          />
          <Route path="/admin_page" element={<Navigate to="/admin-choice" replace />} />
          <Route
            path="/admin-choice"
            element={
              <SuspenseRoute>
                <P.AdminRoute>
                  <P.AdminChoicePanel />
                </P.AdminRoute>
              </SuspenseRoute>
            }
          />
          <Route
            path="/solutions"
            element={
              <SuspenseRoute>
                <P.Solutions />
              </SuspenseRoute>
            }
          />
          <Route
            path="/solutions/vendors"
            element={
              <SuspenseRoute>
                <P.Vendors />
              </SuspenseRoute>
            }
          />
          <Route
            path="/solutions/restaurant"
            element={
              <SuspenseRoute>
                <P.Restaurant />
              </SuspenseRoute>
            }
          />
          <Route
            path="/solutions/property"
            element={
              <SuspenseRoute>
                <P.Property />
              </SuspenseRoute>
            }
          />
          <Route
            path="/solutions/farmers"
            element={
              <SuspenseRoute>
                <P.Farmers />
              </SuspenseRoute>
            }
          />
          <Route
            path="/portfolios/data-scientist/*"
            element={
              <SuspenseRoute>
                <P.DataScientistPage />
              </SuspenseRoute>
            }
          />
          <Route
            path="/portfolios/cleaningService/*"
            element={
              <SuspenseRoute>
                <P.CleaningPage />
              </SuspenseRoute>
            }
          />
          <Route
            path="/portfolios/localVendor"
            element={
              <VendorProvider forceDefault={true}>
                <SuspenseRoute>
                  <P.LocalVendorApp />
                </SuspenseRoute>
              </VendorProvider>
            }
          />
          <Route
            path="/resume"
            element={
              <VendorProvider>
                <SuspenseRoute>
                  <P.ResumeUpload />
                </SuspenseRoute>
              </VendorProvider>
            }
          />
          <Route
            path="/onboarding_info"
            element={
              <VendorProvider>
                <SuspenseRoute>
                  <P.OnboardingInfoPage />
                </SuspenseRoute>
              </VendorProvider>
            }
          />
          <Route
            path="/portfolios/vendor/:username/:id/*"
            element={
              <VendorProvider>
                <SuspenseRoute>
                  <P.LocalVendorApp />
                </SuspenseRoute>
              </VendorProvider>
            }
          />
          <Route
            path="/portfolios/photographer/*"
            element={
              <SuspenseRoute>
                <P.PhotographerPage />
              </SuspenseRoute>
            }
          />
          <Route
            path="/portfolios/handyman"
            element={
              <PortfolioProvider>
                <WidgetOverlayWrapper />
              </PortfolioProvider>
            }
          >
            <Route
              index
              element={
                <SuspenseRoute>
                  <P.HandymanShowcasePage />
                </SuspenseRoute>
              }
            />
            <Route
              path=":id"
              element={
                <SuspenseRoute>
                  <P.HandymanPage />
                </SuspenseRoute>
              }
            />
            <Route
              path=":id/edit"
              element={
                <SuspenseRoute>
                  <P.EditHandymanPortfolio />
                </SuspenseRoute>
              }
            />
          </Route>
          <Route
            path="/portfolios/healthcare"
            element={
              <SuspenseRoute>
                <P.HealthcareLanding />
              </SuspenseRoute>
            }
          />
          <Route
            path="/portfolios/healthcare/search"
            element={
              <SuspenseRoute>
                <P.HealthcareSearch />
              </SuspenseRoute>
            }
          />
          <Route
            path="/portfolios/healthcare/demo"
            element={
              <SuspenseRoute>
                <P.HealthcareHome />
              </SuspenseRoute>
            }
          />
          <Route
            path="/portfolios/healthcare/demo/services"
            element={
              <SuspenseRoute>
                <P.HealthcareServices />
              </SuspenseRoute>
            }
          />
          <Route
            path="/portfolios/healthcare/demo/blog"
            element={
              <SuspenseRoute>
                <P.HealthcareBlog />
              </SuspenseRoute>
            }
          />
          <Route
            path="/portfolios/healthcare/demo/blog/:id"
            element={
              <SuspenseRoute>
                <P.HealthcareBlogPost />
              </SuspenseRoute>
            }
          />
          <Route
            path="/portfolios/healthcare/demo/gallery"
            element={
              <SuspenseRoute>
                <P.HealthcareGallery />
              </SuspenseRoute>
            }
          />
          <Route
            path="/portfolios/healthcare/demo/contact"
            element={
              <SuspenseRoute>
                <P.HealthcareContact />
              </SuspenseRoute>
            }
          />
          <Route
            path="/portfolios/healthcare/:practiceId"
            element={
              <LazyHealthcare>
                <PortfolioProvider>
                  <WidgetOverlayWrapper />
                </PortfolioProvider>
              </LazyHealthcare>
            }
          >
            <Route
              index
              element={
                <LazyHealthcare>
                  <P.HealthcareHome />
                </LazyHealthcare>
              }
            />
            <Route
              path="services"
              element={
                <LazyHealthcare>
                  <P.HealthcareServices />
                </LazyHealthcare>
              }
            />
            <Route
              path="blog"
              element={
                <LazyHealthcare>
                  <P.HealthcareBlog />
                </LazyHealthcare>
              }
            />
            <Route
              path="blog/:id"
              element={
                <LazyHealthcare>
                  <P.HealthcareBlogPost />
                </LazyHealthcare>
              }
            />
            <Route
              path="gallery"
              element={
                <LazyHealthcare>
                  <P.HealthcareGallery />
                </LazyHealthcare>
              }
            />
            <Route
              path="contact"
              element={
                <LazyHealthcare>
                  <P.HealthcareContact />
                </LazyHealthcare>
              }
            />
            <Route
              path="admin/dashboard"
              element={
                <LazyHealthcare>
                  <P.HealthcareAdminDashboard />
                </LazyHealthcare>
              }
            />
          </Route>
          <Route
            path="/editor/*"
            element={
              <SuspenseRoute>
                <P.ResumeUpload />
              </SuspenseRoute>
            }
          />
          <Route
            path="/portfolios/cleaningService/:portfolioId/visitor-login"
            element={
              <SuspenseRoute>
                <P.VisitorLogin />
              </SuspenseRoute>
            }
          />
          <Route
            path="/portfolios/cleaningService/visitor-login"
            element={
              <SuspenseRoute>
                <P.VisitorLogin />
              </SuspenseRoute>
            }
          />
          <Route
            path="/portfolios/cleaningService/:portfolioId/visitor-signup"
            element={
              <SuspenseRoute>
                <P.VisitorSignup />
              </SuspenseRoute>
            }
          />
          <Route
            path="/portfolios/cleaningService/visitor-signup"
            element={
              <SuspenseRoute>
                <P.VisitorSignup />
              </SuspenseRoute>
            }
          />
          <Route
            path="/portfolios/cleaningService/:portfolioId/visitor-profile"
            element={
              <SuspenseRoute>
                <P.VisitorProfile />
              </SuspenseRoute>
            }
          />
          <Route
            path="/portfolios/cleaningService/visitor-profile"
            element={
              <SuspenseRoute>
                <P.VisitorProfile />
              </SuspenseRoute>
            }
          />
          <Route
            path="/portfolios/cleaningService/:portfolioId/visitors"
            element={
              <SuspenseRoute>
                <P.VisitorData />
              </SuspenseRoute>
            }
          />
          <Route
            path="/forgot-password"
            element={
              <SuspenseRoute>
                <P.ForgotPassword />
              </SuspenseRoute>
            }
          />
          <Route
            path="/reset-password/:token"
            element={
              <SuspenseRoute>
                <P.ResetPassword />
              </SuspenseRoute>
            }
          />
          <Route
            path="/p/:slug/my-account"
            element={
              <SuspenseRoute>
                <P.MyAccountLayout mode="platform" />
              </SuspenseRoute>
            }
          >
            <Route
              index
              element={
                <SuspenseRoute>
                  <P.ProfileTab />
                </SuspenseRoute>
              }
            />
            <Route
              path="history"
              element={
                <SuspenseRoute>
                  <P.HistoryTab />
                </SuspenseRoute>
              }
            />
            <Route
              path="bookings"
              element={
                <SuspenseRoute>
                  <P.BookingsTab />
                </SuspenseRoute>
              }
            />
          </Route>
        </Routes>
      </RouteAwareErrorBoundary>
      <FloatingHelpButton />
      {adminRequested && <Tip message="Request received! Our admin team will contact you shortly." />}
      {!isPortfolioWithOwnFooter && <Footer />}
      <CookieConsent />
      <CookieSettings />
      <TelemetryVisit />
    </Layout>
  );
}