import { lazy } from "react";

function lazyNamed(importFn, exportName) {
  return lazy(() => importFn().then((module) => ({ default: module[exportName] })));
}

export const Dashboard = lazy(() => import("@/features/dashboard/Dashboard"));
export const TeamPage = lazy(() => import("@/features/team/TeamPage.jsx"));
export const InviteAcceptPage = lazy(() => import("@/features/team/InviteAcceptPage.jsx"));
export const EmailMvpApp = lazy(() => import("@/features/emailmvp/App"));
export const ResumeUpload = lazy(() => import("@/features/portfolios/unified/ResumeUpload"));
export const CleaningPage = lazy(() =>
  import("@/features/portfolios/_legacy/cleaning-service/src/App.jsx")
);
export const VisitorLogin = lazy(() => import("@/features/auth/GuestAuth/VisitorLogin.jsx"));
export const VisitorSignup = lazy(() => import("@/features/auth/GuestAuth/VisitorSignup.jsx"));
export const VisitorProfile = lazy(() => import("@/features/auth/GuestAuth/VisitorProfile.jsx"));
export const VisitorData = lazy(() =>
  import("@/features/portfolios/_legacy/cleaning-service/components/VisitorData")
);
export const PortfolioPage = lazy(() =>
  import("@/features/portfolios/_legacy/project-manager/pages/PortfolioPage")
);
export const PhotographerPage = lazy(() =>
  import("@/features/portfolios/_legacy/photographer/PhotographerApp.jsx")
);
export const ExamplePortfolios = lazy(() => import("@/features/landing/ExamplePortfolios"));
export const DataScientistPage = lazy(() =>
  import("@/features/portfolios/_legacy/data-scientist/pages/DataScientistPage")
);
export const BagglemeAuthHandoff = lazy(() => import("@/features/auth/BagglemeAuthHandoff"));
export const HandymanShowcasePage = lazy(() =>
  import("@/features/portfolios/_legacy/handyman/HandyManShowcasePage.jsx")
);
export const HandymanPage = lazy(() =>
  import("@/features/portfolios/_legacy/handyman/HandyManPage.jsx")
);
export const EditHandymanPortfolio = lazy(() =>
  import("@/features/portfolios/_legacy/handyman/EditHandymanPortfolio.jsx")
);
export const Occupations = lazy(() => import("@/features/solutions/Occupations"));
export const LocalVendorApp = lazy(() =>
  import("@/features/portfolios/_legacy/local-vendor/LocalVendorApp.jsx")
);
export const Payment = lazy(() => import("@/features/payments/Payment"));
export const SuccessPage = lazy(() => import("@/features/payments/SuccessPage.jsx"));
export const ITForm = lazy(() => import("@/features/support/ITForm"));
export const OnboardingFlow = lazy(() => import("@/features/onboarding/components/OnboardingFlow"));
export const UserProfile = lazy(() => import("@/features/profile/UserProfile/UserProfile.jsx"));
export const OnboardingInfoPage = lazy(() => import("@/features/onboarding/OnboardingInfoPage"));
export const TicketingPage = lazy(() => import("@/features/support/ticketing/TicketingPage.jsx"));
export const PortfolioEditLogViewer = lazy(() =>
  import("@/features/admin/PortfolioEditLogViewer.jsx")
);
export const Solutions = lazy(() => import("@/features/solutions/Solutions/Solutions.jsx"));
export const Vendors = lazy(() => import("@/features/solutions/Solutions/Vendors"));
export const Restaurant = lazy(() => import("@/features/solutions/Solutions/Restaurant"));
export const Property = lazy(() => import("@/features/solutions/Solutions/Property"));
export const Farmers = lazy(() => import("@/features/solutions/Solutions/Farmers"));
export const HealthcareHome = lazy(() =>
  import("@/features/portfolios/_legacy/healthcare/pages/Home.jsx")
);
export const HealthcareServices = lazy(() =>
  import("@/features/portfolios/_legacy/healthcare/pages/Services.jsx")
);
export const HealthcareBlog = lazy(() =>
  import("@/features/portfolios/_legacy/healthcare/pages/blog/Blog.jsx")
);
export const HealthcareBlogPost = lazy(() =>
  import("@/features/portfolios/_legacy/healthcare/pages/blog/BlogPost.jsx")
);
export const HealthcareContact = lazy(() =>
  import("@/features/portfolios/_legacy/healthcare/pages/Contact.jsx")
);
export const HealthcareGallery = lazy(() =>
  import("@/features/portfolios/_legacy/healthcare/pages/Gallery.jsx")
);
export const HealthcareSearch = lazy(() =>
  import("@/features/portfolios/_legacy/healthcare/pages/SearchResults.jsx")
);
export const HealthcareAdminDashboard = lazy(() =>
  import("@/features/portfolios/_legacy/healthcare/pages/admin/AdminDashboard.jsx")
);
export const HealthcareLanding = lazy(() =>
  import("@/features/portfolios/_legacy/healthcare/pages/Landing.jsx")
);
export const AdminChoicePanel = lazy(() => import("@/features/admin/AdminChoicePanel.jsx"));
export const SuperAdminLogin = lazy(() => import("@/features/admin/SuperAdminLogin.jsx"));
export const WidgetOverlay = lazy(() =>
  import("@/features/portfolios/unified/WidgetOverlay/WidgetOverlay.jsx")
);
export const AiPortfolioCreatorPage = lazy(() =>
  import("@/features/portfolios/unified/ai-creator/AiPortfolioCreatorPage.jsx")
);
export const PrivacyPolicyPage = lazy(() => import("@/features/legal/PrivacyPolicyPage.jsx"));
export const TermsOfServicePage = lazy(() => import("@/features/legal/TermsOfServicePage.jsx"));
export const ContactPage = lazy(() => import("@/features/landing/ContactPage.jsx"));
export const PricingPage = lazy(() => import("@/features/landing/PricingPage.jsx"));
export const PortfolioRenderer = lazy(() =>
  import("@/features/portfolios/unified/PortfolioRenderer.jsx")
);
export const PortfolioEditor = lazy(() =>
  import("@/features/portfolios/unified/PortfolioEditor.jsx")
);
export const ForgotPassword = lazy(() => import("@/features/auth/PasswordReset/ForgotPassword"));
export const ResetPassword = lazy(() => import("@/features/auth/PasswordReset/ResetPassword"));
export const ProtectedHealthcareRoute = lazy(() =>
  import("@/features/portfolios/_legacy/healthcare/ProtectedHealthcareRoute.jsx")
);
export const MyAccountLayout = lazy(() => import("@/features/portfolio-users/MyAccountLayout.jsx"));
export const ProfileTab = lazy(() => import("@/features/portfolio-users/tabs/ProfileTab.jsx"));
export const HistoryTab = lazy(() => import("@/features/portfolio-users/tabs/HistoryTab.jsx"));
export const BookingsTab = lazy(() => import("@/features/portfolio-users/tabs/BookingsTab.jsx"));
export const DeveloperApiKeysPage = lazy(() =>
  import("@/features/developer/DeveloperApiKeysPage.jsx")
);
export const WebhooksPage = lazy(() => import("@/features/developer/WebhooksPage.jsx"));
export const DeveloperAppsPage = lazy(() => import("@/features/developer/DeveloperAppsPage.jsx"));
export const IntegrationsPage = lazy(() => import("@/features/developer/IntegrationsPage.jsx"));
export const AppDetailPage = lazy(() => import("@/features/developer/AppDetailPage.jsx"));
export const OAuthConsentPage = lazy(() => import("@/features/developer/OAuthConsentPage.jsx"));
export const ApiReferencePage = lazy(() =>
  import("@/features/developer/docs/ApiReferencePage.jsx")
);
export const DeveloperPortalLayout = lazyNamed(
  () => import("@/features/developer/docs/DeveloperPortal.jsx"),
  "DeveloperPortalLayout"
);
export const GettingStartedPage = lazyNamed(
  () => import("@/features/developer/docs/DeveloperPortal.jsx"),
  "GettingStartedPage"
);
export const AuthDocsPage = lazyNamed(
  () => import("@/features/developer/docs/DeveloperPortal.jsx"),
  "AuthDocsPage"
);
export const McpDocsPage = lazyNamed(
  () => import("@/features/developer/docs/DeveloperPortal.jsx"),
  "McpDocsPage"
);
export const OAuthDocsPage = lazyNamed(
  () => import("@/features/developer/docs/DeveloperPortal.jsx"),
  "OAuthDocsPage"
);
export const WebhookDocsPage = lazyNamed(
  () => import("@/features/developer/docs/DeveloperPortal.jsx"),
  "WebhookDocsPage"
);
export const ConnectYourAiPage = lazy(() =>
  import("@/features/developer/docs/ConnectYourAiPage.jsx")
);
export const AdminRoute = lazy(() => import("@/features/admin/AdminRoute.jsx"));