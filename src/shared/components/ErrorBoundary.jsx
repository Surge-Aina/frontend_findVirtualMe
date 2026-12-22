import React from "react";
import { useLocation } from "react-router-dom";
import { logApiError } from "@/shared/api/safeLog";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidUpdate(prevProps) {
    if (this.props.resetKey !== prevProps.resetKey && this.state.hasError) {
      this.setState({ hasError: false, error: null });
    }
  }

  componentDidCatch(error, _errorInfo) {
    logApiError(error, "ErrorBoundary caught an error");
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          className="error-fallback"
          style={{
            padding: "2rem",
            textAlign: "center",
            minHeight: "50vh",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "#fef2f2",
            borderRadius: "8px",
            margin: "2rem",
          }}
        >
          <h1 style={{ color: "#dc2626", marginBottom: "1rem" }}>Something went wrong</h1>
          <p style={{ color: "#6b7280", marginBottom: "1.5rem" }}>
            We're sorry, but something unexpected happened.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              padding: "0.5rem 1.5rem",
              backgroundColor: "#3b82f6",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontSize: "1rem",
            }}
          >
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export function RouteAwareErrorBoundary({ children }) {
  const location = useLocation();
  const resetKey = `${location.pathname}${location.search}`;
  return <ErrorBoundary resetKey={resetKey}>{children}</ErrorBoundary>;
}

export default ErrorBoundary;