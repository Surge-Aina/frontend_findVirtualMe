import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import PortfolioEditor from "../PortfolioEditor";
import { AuthContext } from "@/shared/context/AuthContext";
import { isEditorDraftLoadRecoveryEnabled } from "../editorDraftLoadRecoveryFlag";
import { portfolioApi } from "@/shared/api/portfolioApi";

jest.mock("react-toastify", () => ({
  toast: { error: jest.fn(), success: jest.fn(), info: jest.fn() },
}));

jest.mock("../editorDraftLoadRecoveryFlag", () => ({
  isEditorDraftLoadRecoveryEnabled: jest.fn(),
}));

jest.mock("@/shared/config/editorUnsavedChanges", () => ({
  isEditorUnsavedChangesEnabled: jest.fn(() => false),
}));

jest.mock("@/shared/config/editorPublishFlow", () => ({
  isEditorPublishFlowEnabled: jest.fn(() => false),
}));

jest.mock("@/shared/api/portfolioApi", () => ({
  isPortfolioDraftsDisabledError: (err) =>
    err?.response?.status === 404 && err?.response?.data?.code === "DRAFTS_DISABLED",
  resetSiteDraftsProbeCache: jest.fn(),
  portfolioApi: {
    getById: jest.fn(),
    getDraft: jest.fn(),
    getBlockTypes: jest.fn(() =>
      Promise.resolve({ data: [{ type: "hero", label: "Hero" }] })
    ),
    update: jest.fn(),
    publish: jest.fn(),
    listVersions: jest.fn(() => Promise.resolve({ data: { versions: [] } })),
  },
}));

jest.mock("@/shared/api/axiosAuth", () => ({
  __esModule: true,
  default: { get: jest.fn(() => Promise.resolve({ data: {} })), patch: jest.fn() },
}));

jest.mock("../portfolioSectionEditors", () => {
  const C = () => null;
  return new Proxy(
    {},
    {
      get: () => C,
    }
  );
});
jest.mock("../PortfolioEditorFields", () => ({
  HeroEditor: () => null,
  ContactEditor: () => null,
  JsonEditor: () => null,
}));
jest.mock("../DashboardBlockEditors", () => ({
  DashboardChartEditor: () => null,
  DashboardTableEditor: () => null,
}));
jest.mock("../ai-creator/PortfolioEditorWorkspacePanels", () => ({
  PortfolioSiteSettingsPanel: () => null,
  PortfolioPublishReadinessPanel: () => null,
  PortfolioAgentDesignPanel: () => null,
  PortfolioAgentAiPanel: () => null,
}));
jest.mock("../PageBannersPanel", () => ({ __esModule: true, default: () => null }));
jest.mock("../ai-creator/AgentDesignPreview", () => ({ AgentDesignPreview: () => null }));

const auth = {
  user: { _id: "owner1", email: "owner@example.test" },
  refreshUser: jest.fn(),
};

function setMatchMedia() {
  window.matchMedia = jest.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    addListener: jest.fn(),
    removeListener: jest.fn(),
    dispatchEvent: jest.fn(),
  }));
}

function renderEditor({ entry = "/portfolios/view/site1/edit", prefetched } = {}) {
  return render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={[entry]}>
        <Routes>
          <Route
            path="/portfolios/view/:id/edit"
            element={<PortfolioEditor portfolioData={prefetched} />}
          />
          <Route
            path="/dashboard/custom-domain/edit"
            element={<PortfolioEditor portfolioData={prefetched} />}
          />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

describe("editor draft load recovery", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setMatchMedia();
  });

  it("shows recovery screen on draft load failure without calling getById when flag on", async () => {
    isEditorDraftLoadRecoveryEnabled.mockReturnValue(true);
    portfolioApi.getDraft.mockRejectedValue({ response: { status: 500 } });

    renderEditor();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /could not load your portfolio draft/i
    );
    expect(screen.getByRole("button", { name: /retry loading draft/i })).toBeInTheDocument();
    expect(portfolioApi.getById).not.toHaveBeenCalled();
  });

  it("still opens published portfolio when drafts are disabled", async () => {
    isEditorDraftLoadRecoveryEnabled.mockReturnValue(true);
    portfolioApi.getDraft.mockRejectedValue({
      response: { status: 404, data: { code: "DRAFTS_DISABLED" } },
    });
    portfolioApi.getById.mockResolvedValue({
      data: { _id: "site1", template: "agent", title: "Live", sections: [] },
    });

    renderEditor();

    await waitFor(() => expect(portfolioApi.getById).toHaveBeenCalledWith("site1"));
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("retry on custom-domain editor uses prefetched portfolio id when route has no id", async () => {
    isEditorDraftLoadRecoveryEnabled.mockReturnValue(true);
    portfolioApi.getDraft
      .mockRejectedValueOnce({ response: { status: 500 } })
      .mockResolvedValueOnce({
        data: {
          published: { _id: "custom1", template: "agent", title: "Draft", sections: [] },
          hasDraft: false,
        },
      });

    renderEditor({
      entry: "/dashboard/custom-domain/edit",
      prefetched: { _id: "custom1", template: "agent", title: "Live", sections: [] },
    });

    await screen.findByRole("button", { name: /retry loading draft/i });
    await userEvent.click(screen.getByRole("button", { name: /retry loading draft/i }));

    await waitFor(() => expect(portfolioApi.getDraft).toHaveBeenCalledWith("custom1"));
    expect(portfolioApi.getDraft).toHaveBeenCalledTimes(2);
  });

  it("shows recovery when draft loads without a published portfolio", async () => {
    isEditorDraftLoadRecoveryEnabled.mockReturnValue(true);
    portfolioApi.getDraft.mockResolvedValueOnce({
      data: {
        draft: { portfolioId: "site1", sections: [] },
        hasDraft: true,
      },
    });

    renderEditor();

    expect(await screen.findByRole("alert")).toHaveTextContent(
      /could not load your portfolio draft/i
    );
    expect(screen.queryByText(/portfolio not found/i)).not.toBeInTheDocument();
  });

  it("does not clear loading for a new portfolio when a stale retry finishes", async () => {
    isEditorDraftLoadRecoveryEnabled.mockReturnValue(true);
    let resolveRetry;
    portfolioApi.getDraft
      .mockRejectedValueOnce({ response: { status: 500 } })
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveRetry = () =>
              resolve({
                data: {
                  published: { _id: "site1", template: "agent", title: "A", sections: [] },
                  hasDraft: false,
                },
              });
          })
      )
      .mockResolvedValueOnce({
        data: {
          published: { _id: "site2", template: "agent", title: "B", sections: [] },
          hasDraft: false,
        },
      });

    const { unmount } = render(
      <AuthContext.Provider value={auth}>
        <MemoryRouter initialEntries={["/portfolios/view/site1/edit"]}>
          <Routes>
            <Route path="/portfolios/view/:id/edit" element={<PortfolioEditor />} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    );

    await screen.findByRole("button", { name: /retry loading draft/i });
    await userEvent.click(screen.getByRole("button", { name: /retry loading draft/i }));

    unmount();
    render(
      <AuthContext.Provider value={auth}>
        <MemoryRouter initialEntries={["/portfolios/view/site2/edit"]}>
          <Routes>
            <Route path="/portfolios/view/:id/edit" element={<PortfolioEditor />} />
          </Routes>
        </MemoryRouter>
      </AuthContext.Provider>
    );

  await waitFor(() => expect(portfolioApi.getDraft).toHaveBeenCalledWith("site2"));
    resolveRetry();
    await waitFor(() => expect(portfolioApi.getDraft).toHaveBeenCalledTimes(3));
    expect(screen.queryByText("A")).not.toBeInTheDocument();
  });

  it("retry loads draft after a network error", async () => {
    isEditorDraftLoadRecoveryEnabled.mockReturnValue(true);
    portfolioApi.getDraft
      .mockRejectedValueOnce({ response: { status: 500 } })
      .mockResolvedValueOnce({
        data: {
          published: { _id: "site1", template: "agent", title: "Draft", sections: [] },
          hasDraft: false,
        },
      });

    renderEditor();
    await screen.findByRole("button", { name: /retry loading draft/i });
    await userEvent.click(screen.getByRole("button", { name: /retry loading draft/i }));

    await waitFor(() => expect(portfolioApi.getDraft).toHaveBeenCalledTimes(2));
  });
});