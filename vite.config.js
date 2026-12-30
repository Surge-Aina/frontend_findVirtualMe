import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const portfolioPublicPerfA11y =
  process.env.VITE_PORTFOLIO_PUBLIC_PERF_A11Y_ENABLED === "true";

export default defineConfig({
  define: {
    "import.meta.env.FEATURE_DASHBOARD_ONBOARDING_A11Y_ENABLED": JSON.stringify(
      process.env.FEATURE_DASHBOARD_ONBOARDING_A11Y_ENABLED ?? ""
    ),
    "import.meta.env.FEATURE_DOMAIN_SITE_RETRY_ENABLED": JSON.stringify(
      process.env.FEATURE_DOMAIN_SITE_RETRY_ENABLED ?? ""
    ),
    "import.meta.env.FEATURE_VERSION_HISTORY_RECOVERY_ENABLED": JSON.stringify(
      process.env.FEATURE_VERSION_HISTORY_RECOVERY_ENABLED ?? ""
    ),
    "import.meta.env.FEATURE_MCP_CONNECT_ONBOARDING_ENABLED": JSON.stringify(
      process.env.FEATURE_MCP_CONNECT_ONBOARDING_ENABLED ?? ""
    ),
    "import.meta.env.FEATURE_DOMAIN_MANAGEMENT_RECOVERY_ENABLED": JSON.stringify(
      process.env.FEATURE_DOMAIN_MANAGEMENT_RECOVERY_ENABLED ?? ""
    ),
    "import.meta.env.FEATURE_EDITOR_UNSAVED_CHANGES_ENABLED": JSON.stringify(
      process.env.FEATURE_EDITOR_UNSAVED_CHANGES_ENABLED ?? ""
    ),
    "import.meta.env.FEATURE_AUTH_RETURN_CONTINUITY_ENABLED": JSON.stringify(
      process.env.FEATURE_AUTH_RETURN_CONTINUITY_ENABLED ?? ""
    ),
    "import.meta.env.FEATURE_RESUME_UPLOAD_ACCESSIBILITY_ENABLED": JSON.stringify(
      process.env.FEATURE_RESUME_UPLOAD_ACCESSIBILITY_ENABLED ?? ""
    ),
    "import.meta.env.FEATURE_EDITOR_DRAFT_LOAD_RECOVERY_ENABLED": JSON.stringify(
      process.env.FEATURE_EDITOR_DRAFT_LOAD_RECOVERY_ENABLED ?? ""
    ),
    "import.meta.env.FEATURE_PUBLIC_VIEW_CURRENT_CONTENT_ENABLED": JSON.stringify(
      process.env.FEATURE_PUBLIC_VIEW_CURRENT_CONTENT_ENABLED ?? ""
    ),
    "import.meta.env.FEATURE_ONBOARDING_COMPLETION_RECOVERY_ENABLED": JSON.stringify(
      process.env.FEATURE_ONBOARDING_COMPLETION_RECOVERY_ENABLED ?? ""
    ),
    "import.meta.env.FEATURE_PASSWORD_RECOVERY_A11Y_ENABLED": JSON.stringify(
      process.env.FEATURE_PASSWORD_RECOVERY_A11Y_ENABLED ?? ""
    ),
    "import.meta.env.FEATURE_IMAGE_FIELD_EDIT_RECOVERY_ENABLED": JSON.stringify(
      process.env.FEATURE_IMAGE_FIELD_EDIT_RECOVERY_ENABLED ?? ""
    ),
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
      "@portfolio-monaco-editor-adapter": path.resolve(
        __dirname,
        portfolioPublicPerfA11y
          ? "src/features/portfolios/unified/MonacoEditorAdapter.lazy.jsx"
          : "src/features/portfolios/unified/MonacoEditorAdapter.sync.jsx"
      ),
    },
  },

  plugins: [react(), tailwindcss()],

  server: {
    headers: {
      "Cross-Origin-Opener-Policy": "same-origin-allow-popups",
      "Cross-Origin-Embedder-Policy": "unsafe-none",
      "Cross-Origin-Resource-Policy": "cross-origin",
    },
    host:true,
    port:5173,
    allowedHosts: ["mytestdomain.local", "localhost"],
  },
});
