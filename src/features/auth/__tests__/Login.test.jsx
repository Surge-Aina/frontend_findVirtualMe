import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Login from "@/features/auth/Login";
import { AuthContext } from "@/shared/context/AuthContext";
import { MaintenanceProvider } from "@/shared/maintenance/MaintenanceProvider";

const mockNavigate = jest.fn();

jest.mock("react-router-dom", () => {
  const actual = jest.requireActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

jest.mock("@/features/auth/phoneLogin/PhoneLoginSection", () => ({
  __esModule: true,
  default: () => null,
}));

describe("Login page", () => {
  let mockLogin;

  const renderPage = (initialEntry = "/login") =>
    render(
      <MemoryRouter initialEntries={[initialEntry]}>
        <MaintenanceProvider>
          <AuthContext.Provider value={{ login: mockLogin, setUserAfterLogin: jest.fn() }}>
            <Login />
          </AuthContext.Provider>
        </MaintenanceProvider>
      </MemoryRouter>
    );

  beforeEach(() => {
    mockLogin = jest.fn().mockResolvedValue(undefined);
    mockNavigate.mockReset();
    delete import.meta.env.VITE_MAINTENANCE_MODE;
    delete import.meta.env.VITE_PHONE_LOGIN_ENABLED;
    global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200 });
  });

  test("shows email or username, password, and a link to sign up", () => {
    renderPage();

    expect(screen.getByRole("heading", { name: "Sign In" })).toBeInTheDocument();
    expect(screen.getByLabelText(/email or username/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /sign up/i })).toHaveAttribute("href", "/signup");
    expect(screen.queryByPlaceholderText("Name")).not.toBeInTheDocument();
  });

  test("asks for both fields before calling login", () => {
    renderPage();
    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));
    expect(mockLogin).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(/email or username and password/i);
  });

  test("submits the identifier and password", async () => {
    renderPage();
    fireEvent.change(screen.getByLabelText(/email or username/i), {
      target: { value: "ada" },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: "secret" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));

    await waitFor(() => expect(mockLogin).toHaveBeenCalledWith("ada", "secret"));
    expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
  });

  test("disables submit while maintenance mode is on", () => {
    import.meta.env.VITE_MAINTENANCE_MODE = "true";
    renderPage();
    expect(screen.getByRole("button", { name: "Sign In" })).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent(/temporarily unavailable/i);
  });

  test("navigates to returnTo when it is a safe same-origin path", async () => {
    renderPage("/login?returnTo=%2Finvite%2Faccept");
    fireEvent.change(screen.getByLabelText(/email or username/i), {
      target: { value: "ada" },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: "secret" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));

    await waitFor(() => expect(mockLogin).toHaveBeenCalled());
    expect(mockNavigate).toHaveBeenCalledWith("/invite/accept");
  });

  test.each([
    ["protocol-relative", "/login?returnTo=%2F%2Fevil.example"],
    ["backslash", "/login?returnTo=%2F%5Cevil"],
  ])("falls back to dashboard for unsafe returnTo (%s)", async (_label, entry) => {
    renderPage(entry);
    fireEvent.change(screen.getByLabelText(/email or username/i), {
      target: { value: "ada" },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: "secret" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));
    await waitFor(() => expect(mockLogin).toHaveBeenCalled());
    expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
  });

  test("shows a sign-in failure message", async () => {
    mockLogin.mockRejectedValue(new Error("nope"));
    renderPage();
    fireEvent.change(screen.getByLabelText(/email or username/i), {
      target: { value: "ada@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/^password$/i), {
      target: { value: "secret" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Sign In" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(/sign-in failed/i);
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});
