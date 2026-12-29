import React from "react";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import axiosAuth from "@/shared/api/axiosAuth";
import { AuthContext } from "@/shared/context/AuthContext";
import DeveloperApiKeysPage from "../DeveloperApiKeysPage";
import ConnectYourAiPage from "../docs/ConnectYourAiPage";
import SecretRevealModal from "../SecretRevealModal";
import { MCP_CONNECT_SAMPLE_PROMPTS } from "../mcpConnectOnboardingMessages";

const mockIsMcpConnectOnboardingEnabled = jest.fn(() => false);

jest.mock("@/shared/config/mcpConnectOnboarding", () => {
  const actual = jest.requireActual("@/shared/config/mcpConnectOnboarding");
  return {
    ...actual,
    isMcpConnectOnboardingEnabled: (...args) => mockIsMcpConnectOnboardingEnabled(...args),
  };
});

jest.mock("@/shared/api/axiosAuth", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

jest.mock("react-toastify", () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));

const mockNavigate = jest.fn();
jest.mock("react-router-dom", () => {
  const actual = jest.requireActual("react-router-dom");
  return { ...actual, useNavigate: () => mockNavigate };
});

const activeKey = {
  id: "key_example_1",
  name: "Partner reader",
  prefix: "fvm_example1",
  last4: "ab12",
  scopes: ["sites:read", "profile:read"],
  createdAt: "2026-01-02T00:00:00.000Z",
  lastUsedAt: null,
  revokedAt: null,
  replacedBy: null,
};

const EXAMPLE_SECRET = "fvm_example_secret_shown_once";

function renderApiKeys(route = "/developer", token = "session-token") {
  return render(
    <AuthContext.Provider value={{ user: { _id: "user_example" }, token }}>
      <MemoryRouter initialEntries={[route]}>
        <Routes>
          <Route path="/developer" element={<DeveloperApiKeysPage />} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe("MCP connect onboarding", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockIsMcpConnectOnboardingEnabled.mockReturnValue(false);
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: jest.fn().mockResolvedValue(undefined) },
    });
    axiosAuth.get.mockResolvedValue({ data: { data: [activeKey] } });
  });

  describe("flag off parity", () => {
    it("hides keys callout on API Keys", async () => {
      renderApiKeys();
      await screen.findByText("Partner reader");
      expect(screen.queryByTestId("mcp-connect-onboarding-keys-callout")).not.toBeInTheDocument();
    });

    it("hides connect steps on Connect your AI", () => {
      render(
        <MemoryRouter>
          <ConnectYourAiPage />
        </MemoryRouter>
      );
      expect(screen.queryByTestId("mcp-connect-onboarding-steps")).not.toBeInTheDocument();
      expect(screen.queryByTestId("mcp-connect-sample-prompts")).not.toBeInTheDocument();
      expect(screen.getByRole("link", { name: /your profile/i })).toHaveAttribute("href", "/profile");
    });

    it("SecretRevealModal matches legacy markup when connectOnboardingA11y is off", () => {
      const { container } = render(
        <SecretRevealModal title="Copy" warning="Warn" secret={EXAMPLE_SECRET} onClose={() => {}} />
      );
      expect(container.querySelector("[aria-describedby]")).toBeNull();
      expect(screen.getByRole("button", { name: "I have stored this" })).not.toBeDisabled();
    });
  });

  describe("flag on", () => {
    beforeEach(() => {
      mockIsMcpConnectOnboardingEnabled.mockReturnValue(true);
    });

    it("shows connect steps, sample prompts, domain link, and API Keys footer link", () => {
      render(
        <MemoryRouter>
          <ConnectYourAiPage />
        </MemoryRouter>
      );
      expect(screen.getByTestId("mcp-connect-onboarding-steps")).toBeInTheDocument();
      expect(screen.getByTestId("mcp-connect-oauth-first")).toBeInTheDocument();
      expect(screen.getByTestId("mcp-connect-sample-prompts")).toBeInTheDocument();
      expect(screen.getByRole("link", { name: "Domain Management" }).getAttribute("href")).toBe(
        "/profile?tab=Domain%20Management"
      );
      for (const prompt of MCP_CONNECT_SAMPLE_PROMPTS) {
        expect(screen.getByText(prompt.label)).toBeInTheDocument();
        expect(screen.getByText(prompt.text)).toBeInTheDocument();
      }
      expect(screen.getByRole("link", { name: "Create an API key" }).getAttribute("href")).toBe("/developer?mcp=1");
      const footerKeysLink = screen
        .getAllByRole("link", { name: "API Keys" })
        .find((node) => node.getAttribute("href") === "/developer?mcp=1");
      expect(footerKeysLink).toBeTruthy();
      expect(screen.queryByRole("link", { name: /your profile/i })).not.toBeInTheDocument();
    });

    it("shows API keys callout and read-only selection from ?mcp=1", async () => {
      renderApiKeys("/developer?mcp=1");
      await screen.findByText("Partner reader");
      expect(screen.getByTestId("mcp-connect-onboarding-keys-callout")).toBeInTheDocument();
      expect(screen.getByLabelText("Name")).toHaveValue("MCP connector");
      expect(
        screen.getByRole("checkbox", { name: /List and read this account's websites/i })
      ).toBeChecked();
      expect(screen.getByRole("checkbox", { name: /Business profile/i })).toBeChecked();
      expect(screen.getByRole("checkbox", { name: /Edit sites/i })).not.toBeChecked();
    });

    it("applies editing preset with sites:read and sites:write only from the preset button", async () => {
      const user = userEvent.setup();
      renderApiKeys();
      await screen.findByText("Partner reader");
      await user.click(screen.getByRole("button", { name: "Use AI editing preset (edit + publish)" }));
      expect(screen.getByLabelText("Name")).toHaveValue("MCP connector");
      expect(
        screen.getByRole("checkbox", { name: /List and read this account's websites/i })
      ).toBeChecked();
      expect(screen.getByRole("checkbox", { name: /Edit sites/i })).toBeChecked();
      expect(screen.getByRole("checkbox", { name: /Business profile/i })).not.toBeChecked();
      expect(screen.getByText(/Adds sites:write so your partner can edit site drafts/i)).toBeInTheDocument();
    });

    it("sends only one create request when submit is double-clicked", async () => {
      let resolvePost;
      axiosAuth.post.mockImplementation(
        () =>
          new Promise((resolve) => {
            resolvePost = () =>
              resolve({
                data: {
                  data: { ...activeKey, id: "key_new", name: "MCP connector" },
                  secret: EXAMPLE_SECRET,
                },
              });
          })
      );
      renderApiKeys("/developer?mcp=1");
      await screen.findByText("Partner reader");
      const createButton = screen.getByRole("button", { name: "Create key" });
      fireEvent.click(createButton);
      fireEvent.click(createButton);
      expect(axiosAuth.post).toHaveBeenCalledTimes(1);
      resolvePost();
      expect(await screen.findByRole("dialog", { name: "Copy your API key" })).toBeInTheDocument();
    });

    it("falls back to the name field when closing during a list reload after create", async () => {
      const user = userEvent.setup();
      let resolveList;
      axiosAuth.post.mockResolvedValue({
        data: {
          data: { ...activeKey, id: "key_new", name: "MCP connector" },
          secret: EXAMPLE_SECRET,
        },
      });
      renderApiKeys("/developer?mcp=1");
      await screen.findByText("Partner reader");
      axiosAuth.get.mockImplementation(
        () =>
          new Promise((resolve) => {
            resolveList = () => resolve({ data: { data: [activeKey] } });
          })
      );
      const nameInput = screen.getByLabelText("Name");
      await user.click(screen.getByRole("button", { name: "Create key" }));
      expect(await screen.findByRole("dialog", { name: "Copy your API key" })).toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: "Copy" }));
      await user.click(screen.getByRole("button", { name: "I have stored this" }));
      await waitFor(() => expect(screen.queryByRole("dialog", { name: "Copy your API key" })).not.toBeInTheDocument());
      expect(document.activeElement).toBe(nameInput);

      resolveList();
      const createButton = await screen.findByRole("button", { name: "Create key" });
      await waitFor(() => expect(document.activeElement).toBe(createButton));
    });

    it("restores focus to the rotate control after copy and close when the list reloads", async () => {
      const user = userEvent.setup();
      let resolveList;
      axiosAuth.post.mockImplementation((url) => {
        if (String(url).includes("/rotate")) {
          return Promise.resolve({ data: { data: activeKey, secret: EXAMPLE_SECRET } });
        }
        return Promise.reject(new Error(`Unexpected POST ${url}`));
      });
      renderApiKeys();
      await screen.findByText("Partner reader");
      axiosAuth.get.mockImplementation(
        () =>
          new Promise((resolve) => {
            resolveList = () => resolve({ data: { data: [activeKey] } });
          })
      );
      const rotateButton = screen.getByRole("button", { name: "Rotate API key Partner reader (…ab12)" });
      rotateButton.focus();
      await user.click(rotateButton);
      await user.click(screen.getByRole("button", { name: "Rotate key" }));
      expect(await screen.findByRole("dialog", { name: "Copy your new API key" })).toBeInTheDocument();
      await user.click(screen.getByRole("button", { name: "Copy" }));
      await user.click(screen.getByRole("button", { name: "I have stored this" }));
      await waitFor(() =>
        expect(screen.queryByRole("dialog", { name: "Copy your new API key" })).not.toBeInTheDocument()
      );

      resolveList();
      const rotateAfterReload = await screen.findByRole("button", {
        name: "Rotate API key Partner reader (…ab12)",
      });
      await waitFor(() => expect(document.activeElement).toBe(rotateAfterReload));
    });

    it("restores focus after closing a rotated key dialog without copying", async () => {
      const user = userEvent.setup();
      let resolveList;
      axiosAuth.post.mockImplementation((url) => {
        if (String(url).includes("/rotate")) {
          return Promise.resolve({ data: { data: activeKey, secret: EXAMPLE_SECRET } });
        }
        return Promise.reject(new Error(`Unexpected POST ${url}`));
      });
      renderApiKeys();
      await screen.findByText("Partner reader");
      axiosAuth.get.mockImplementation(
        () =>
          new Promise((resolve) => {
            resolveList = () => resolve({ data: { data: [activeKey] } });
          })
      );
      await user.click(screen.getByRole("button", { name: "Rotate API key Partner reader (…ab12)" }));
      await user.click(screen.getByRole("button", { name: "Rotate key" }));
      expect(await screen.findByRole("dialog", { name: "Copy your new API key" })).toBeInTheDocument();
      const storedButton = screen.getByRole("button", { name: "I have stored this" });
      await user.click(storedButton);
      await user.click(storedButton);
      await waitFor(() =>
        expect(screen.queryByRole("dialog", { name: "Copy your new API key" })).not.toBeInTheDocument()
      );

      resolveList();
      const rotateAfterReload = await screen.findByRole("button", {
        name: "Rotate API key Partner reader (…ab12)",
      });
      await waitFor(() => expect(document.activeElement).toBe(rotateAfterReload));
    });

    it("allows closing the secret modal without copy after a warning", async () => {
      axiosAuth.post.mockResolvedValue({
        data: {
          data: { ...activeKey, id: "key_new", name: "MCP connector" },
          secret: EXAMPLE_SECRET,
        },
      });
      renderApiKeys("/developer?mcp=1");
      await screen.findByText("Partner reader");
      await waitFor(() => expect(screen.getByLabelText("Name")).toHaveValue("MCP connector"));
      fireEvent.click(screen.getByRole("button", { name: "Create key" }));
      expect(await screen.findByRole("dialog", { name: "Copy your API key" })).toBeInTheDocument();
      const storedButton = screen.getByRole("button", { name: "I have stored this" });
      expect(storedButton).not.toBeDisabled();
      fireEvent.click(storedButton);
      expect(screen.getByTestId("secret-close-without-copy-warning")).toBeInTheDocument();
      fireEvent.click(storedButton);
      await waitFor(() =>
        expect(screen.queryByRole("dialog", { name: "Copy your API key" })).not.toBeInTheDocument()
      );
    });

    it("announces a successful copy in a polite live region", async () => {
      render(
        <SecretRevealModal
          title="Copy your API key"
          warning="Shown once."
          secret={EXAMPLE_SECRET}
          onClose={() => {}}
          connectOnboardingA11y
        />
      );
      fireEvent.click(screen.getByRole("button", { name: "Copy" }));
      await waitFor(() =>
        expect(screen.getByText("API key copied to clipboard.", { selector: "[aria-live='polite']" })).toBeInTheDocument()
      );
    });

    it("exposes rotate and revoke labels that name the key", async () => {
      renderApiKeys();
      await screen.findByText("Partner reader");
      expect(screen.getByRole("button", { name: "Rotate API key Partner reader (…ab12)" })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Revoke API key Partner reader (…ab12)" })).toBeInTheDocument();
    });

    it("marks form errors as alerts", async () => {
      renderApiKeys("/developer?mcp=1");
      await screen.findByText("Partner reader");
      const sitesRead = screen.getByRole("checkbox", { name: /List and read this account's websites/i });
      const profileRead = screen.getByRole("checkbox", { name: /Business profile/i });
      fireEvent.click(sitesRead);
      fireEvent.click(profileRead);
      fireEvent.click(screen.getByRole("button", { name: "Create key" }));
      const alert = await screen.findByTestId("api-key-form-error");
      expect(alert).toHaveAttribute("role", "alert");
    });
  });

  describe("SecretRevealModal connect onboarding a11y", () => {
    it("shows a warning on Escape before closing when the key was not copied", async () => {
      const onClose = jest.fn();
      render(
        <SecretRevealModal
          title="Copy your API key"
          warning="Shown once."
          secret={EXAMPLE_SECRET}
          onClose={onClose}
          connectOnboardingA11y
        />
      );
      fireEvent.keyDown(document, { key: "Escape" });
      expect(onClose).not.toHaveBeenCalled();
      expect(screen.getByTestId("secret-close-without-copy-warning")).toBeInTheDocument();
    });
  });
});