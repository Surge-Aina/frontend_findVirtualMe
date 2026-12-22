import { lazy } from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { SuspenseRoute } from "../SuspenseRoute";
import { RouteAwareErrorBoundary } from "@/shared/components/ErrorBoundary";

const DeferredPage = lazy(
  () =>
    new Promise((resolve) => {
      setTimeout(() => {
        resolve({ default: () => <div>Deferred route ready</div> });
      }, 30);
    })
);

describe("SuspenseRoute with RouteAwareErrorBoundary", () => {
  it("shows loading fallback then lazy route content", async () => {
    render(
      <MemoryRouter initialEntries={["/"]}>
        <RouteAwareErrorBoundary>
          <Routes>
            <Route
              path="/"
              element={
                <SuspenseRoute>
                  <DeferredPage />
                </SuspenseRoute>
              }
            />
          </Routes>
        </RouteAwareErrorBoundary>
      </MemoryRouter>
    );

    expect(screen.getByRole("status", { name: /loading page/i })).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText("Deferred route ready")).toBeInTheDocument();
    });
  });
});