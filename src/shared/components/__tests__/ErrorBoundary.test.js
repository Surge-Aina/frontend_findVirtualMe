import React from "react";
import { render, screen } from "@testing-library/react";
import ErrorBoundary, { RouteAwareErrorBoundary } from "@/shared/components/ErrorBoundary";

let mockLocation = { pathname: "/broken", search: "" };
jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useLocation: () => mockLocation,
}));

// Component that throws an error
const ThrowError = () => {
  throw new Error('Test error');
};

// Component that works fine
const WorkingComponent = () => <div>Everything is fine</div>;

describe('ErrorBoundary', () => {
  let consoleErrorSpy;

  beforeEach(() => {
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it('renders children when there is no error', () => {
    render(
      <ErrorBoundary>
        <WorkingComponent />
      </ErrorBoundary>
    );

    expect(screen.getByText('Everything is fine')).toBeInTheDocument();
  });

  it('renders fallback UI when a child component throws', () => {
    render(
      <ErrorBoundary>
        <ThrowError />
      </ErrorBoundary>
    );

    // Check fallback UI appears
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    expect(screen.getByText("We're sorry, but something unexpected happened.")).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /reload page/i })).toBeInTheDocument();
  });

  it('does not render the crashing component content', () => {
    render(
      <ErrorBoundary>
        <ThrowError />
      </ErrorBoundary>
    );

    // The error message should not be visible to users
    expect(screen.queryByText('Test error')).not.toBeInTheDocument();
  });

  it("clears the error state when resetKey changes", () => {
    const ConditionalThrow = ({ shouldThrow }) => {
      if (shouldThrow) throw new Error("Test error");
      return <div>Recovered content</div>;
    };

    const { rerender } = render(
      <ErrorBoundary resetKey="route-a">
        <ConditionalThrow shouldThrow />
      </ErrorBoundary>
    );

    expect(screen.getByText("Something went wrong")).toBeInTheDocument();

    rerender(
      <ErrorBoundary resetKey="route-b">
        <ConditionalThrow shouldThrow={false} />
      </ErrorBoundary>
    );

    expect(screen.getByText("Recovered content")).toBeInTheDocument();
    expect(screen.queryByText("Something went wrong")).not.toBeInTheDocument();
  });

  it("RouteAwareErrorBoundary resets when the route location changes", () => {
    const ConditionalThrow = ({ shouldThrow }) => {
      if (shouldThrow) throw new Error("Test error");
      return <div>Safe route content</div>;
    };

    mockLocation = { pathname: "/broken", search: "" };

    const { rerender } = render(
      <RouteAwareErrorBoundary>
        <ConditionalThrow shouldThrow />
      </RouteAwareErrorBoundary>
    );

    expect(screen.getByText("Something went wrong")).toBeInTheDocument();

    mockLocation = { pathname: "/ok", search: "?tab=domains" };
    rerender(
      <RouteAwareErrorBoundary>
        <ConditionalThrow shouldThrow={false} />
      </RouteAwareErrorBoundary>
    );

    expect(screen.getByText("Safe route content")).toBeInTheDocument();
    expect(screen.queryByText("Something went wrong")).not.toBeInTheDocument();
  });
});