/**
 * @jest-environment jsdom
 */
import React from "react";
import { render, screen, waitFor, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Inbox from "../pages/Inbox";

jest.mock("../api", () => ({
  apiRequest: jest.fn(),
}));

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => jest.fn(),
}));

const { apiRequest } = require("../api");

const auth = { token: "test-token" };

const dangerousHtml =
  '<script>alert(1)</script><p>Email body</p><a href="javascript:alert(1)">x</a>';

function setupApiMocks() {
  apiRequest.mockImplementation((path) => {
    if (path === "/email/email-accounts") {
      return Promise.resolve({
        accounts: [{ id: "acc1", fromEmail: "inbox@example.test" }],
      });
    }
    if (path.startsWith("/email/inbox")) {
      return Promise.resolve({
        messages: [
          {
            uid: "msg-1",
            subject: "Sanitize me",
            from: ["sender@example.test"],
            seen: true,
          },
        ],
      });
    }
    if (path.startsWith("/email/message/")) {
      return Promise.resolve({
        uid: "msg-1",
        subject: "Sanitize me",
        from: ["sender@example.test"],
        html: dangerousHtml,
      });
    }
    return Promise.resolve({});
  });
}

describe("Inbox legacy HTML sanitization", () => {
  const prev = import.meta.env.VITE_SANITIZE_LEGACY_HTML_ENABLED;

  beforeEach(() => {
    jest.clearAllMocks();
    setupApiMocks();
  });

  afterEach(() => {
    import.meta.env.VITE_SANITIZE_LEGACY_HTML_ENABLED = prev;
  });

  it("renders raw stored HTML when flag is off", async () => {
    import.meta.env.VITE_SANITIZE_LEGACY_HTML_ENABLED = "";
    render(
      <MemoryRouter>
        <Inbox auth={auth} />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /load inbox/i })).toBeEnabled();
    });
    fireEvent.click(screen.getByRole("button", { name: /load inbox/i }));

    await waitFor(() => {
      expect(screen.getByText("Sanitize me")).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText("Sanitize me"));

    await waitFor(() => {
      expect(screen.getByText(/Email body/i)).toBeInTheDocument();
    });
    const htmlPane = Array.from(document.querySelectorAll("div")).find((el) =>
      el.innerHTML.includes("Email body")
    );
    expect(htmlPane.innerHTML).toContain("<script>");
    expect(htmlPane.innerHTML).toContain("javascript:alert(1)");
  });

  it("sanitizes stored HTML when flag is on", async () => {
    import.meta.env.VITE_SANITIZE_LEGACY_HTML_ENABLED = "true";
    render(
      <MemoryRouter>
        <Inbox auth={auth} />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByRole("button", { name: /load inbox/i })).toBeEnabled();
    });
    fireEvent.click(screen.getByRole("button", { name: /load inbox/i }));

    await waitFor(() => {
      expect(screen.getByText("Sanitize me")).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText("Sanitize me"));

    await waitFor(() => {
      expect(screen.getByText(/Email body/i)).toBeInTheDocument();
    });
    const htmlPane = Array.from(document.querySelectorAll("div")).find((el) =>
      el.innerHTML.includes("Email body")
    );
    expect(htmlPane.innerHTML.toLowerCase()).not.toContain("<script");
    expect(htmlPane.innerHTML).not.toContain("javascript:");
    expect(htmlPane.innerHTML).toContain("<p>");
  });
});