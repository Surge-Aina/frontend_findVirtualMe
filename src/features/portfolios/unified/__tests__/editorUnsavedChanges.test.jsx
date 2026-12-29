import React from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import PortfolioEditor from "../PortfolioEditor";
import { AuthContext } from "@/shared/context/AuthContext";
import { PortfolioVersionHistoryPanel } from "../PortfolioVersionHistoryPanel";
import { useEditorUnsavedChanges } from "../useEditorUnsavedChanges";
import {
  EDITOR_LEAVE_CONFIRM_MESSAGE,
  VERSION_REVERT_UNSAVED_WARNING,
} from "../editorUnsavedChangesMessages";

jest.mock("react-toastify", () => ({
  toast: { error: jest.fn(), success: jest.fn(), info: jest.fn() },
}));

jest.mock("@/shared/config/editorUnsavedChanges", () => ({
  isEditorUnsavedChangesEnabled: jest.fn(),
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
    getBlockTypes: jest.fn(() => Promise.resolve({ data: [{ type: "contact", label: "Contact" }] })),
    update: jest.fn(),
    publish: jest.fn(),
    listVersions: jest.fn(() => Promise.resolve({ data: { versions: [] } })),
    removeSection: jest.fn(),
    reorderSections: jest.fn(),
    addSection: jest.fn(),
    revertVersion: jest.fn(),
  },
}));

jest.mock("@/shared/api/axiosAuth", () => ({
  __esModule: true,
  default: { get: jest.fn(() => Promise.resolve({ data: {} })), patch: jest.fn() },
}));

jest.mock("../portfolioSectionEditors", () => {
  const C = () => null;
  return {
    StatsEditor: C,
    HoursEditor: C,
    SeoEditor: C,
    SummarySectionEditor: C,
    SkillsEditor: C,
    ExperienceEditor: C,
    EducationEditor: C,
    ProjectsEditor: C,
    ServicesDataEditor: C,
    GalleryDataEditor: C,
    BlogDataEditor: C,
    ProcessEditor: C,
    TestimonialsEditor: C,
    FaqEditor: C,
    ClientLogosEditor: C,
    CertificationsEditor: C,
    LanguagesEditor: C,
    TeamEditor: C,
    VideoEmbedEditor: C,
    CaseStudyEditor: C,
    AccountEditor: C,
  };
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
  PortfolioSiteSettingsPanel: () => <div>Mock Site Panel</div>,
  PortfolioPublishReadinessPanel: () => <div>Mock Publish Panel</div>,
  PortfolioAgentDesignPanel: () => null,
  PortfolioAgentAiPanel: () => null,
}));
jest.mock("../PageBannersPanel", () => ({
  __esModule: true,
  default: () => null,
}));
jest.mock("../ai-creator/AgentDesignPreview", () => ({
  AgentDesignPreview: () => null,
}));

import { portfolioApi } from "@/shared/api/portfolioApi";
import { isEditorUnsavedChangesEnabled } from "@/shared/config/editorUnsavedChanges";

const examplePortfolio = {
  _id: "example-portfolio-id",
  template: "handyman",
  title: "Example Site",
  owner: "example-owner-id",
  slug: "",
  publishedVersionNumber: 1,
  draftMode: true,
  sections: [{ _id: "sec-1", type: "hero", order: 0, data: { title: "Hello" }, visible: true }],
};

const auth = {
  user: { _id: "example-owner-id", email: "owner@example.test" },
  login: jest.fn(),
  logout: jest.fn(),
  loading: false,
  token: "example-token",
  refreshUser: jest.fn(),
  setUser: jest.fn(),
  setPendingFile: jest.fn(),
  pendingFile: null,
  contextLoggedIn: true,
  contextLogin: jest.fn(),
  contextLogout: jest.fn(),
};

function setMatchMedia(matches) {
  window.matchMedia = jest.fn().mockImplementation((query) => ({
    matches,
    media: query,
    onchange: null,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
    addListener: jest.fn(),
    removeListener: jest.fn(),
    dispatchEvent: jest.fn(),
  }));
}

function renderEditor(initialPath = "/portfolios/view/example-portfolio-id/edit") {
  return render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={[initialPath]}>
        <Routes>
          <Route path="/portfolios/view/:id/edit" element={<PortfolioEditor />} />
          <Route path="/portfolios/view/:id" element={<div>Preview page</div>} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

function HookProbe({ enabled, isDirty, isSaving }) {
  useEditorUnsavedChanges({ enabled, isDirty, isSaving });
  return (
    <>
      <p data-testid="guard-status">{enabled && (isDirty || isSaving) ? "guarded" : "open"}</p>
      <a href="/elsewhere">Leave</a>
    </>
  );
}

describe("editor unsaved changes (W14-7)", () => {
  const addBeforeUnload = jest.spyOn(window, "addEventListener");
  const removeBeforeUnload = jest.spyOn(window, "removeEventListener");

  beforeEach(() => {
    jest.clearAllMocks();
    setMatchMedia(true);
    window.confirm = jest.fn(() => true);
    isEditorUnsavedChangesEnabled.mockReturnValue(false);
    portfolioApi.getById.mockResolvedValue({ data: examplePortfolio });
    portfolioApi.getDraft.mockResolvedValue({
      data: {
        hasDraft: true,
        published: { ...examplePortfolio, publishedVersionNumber: 1 },
        draft: {
          portfolioId: examplePortfolio._id,
          source: "owner",
          approvalState: "pending_owner",
          title: "Draft headline",
          slug: "",
          sections: examplePortfolio.sections,
        },
      },
    });
    portfolioApi.update.mockImplementation((_id, body) =>
      Promise.resolve({
        data: {
          portfolio: {
            ...examplePortfolio,
            ...body,
            draftMode: true,
          },
        },
      })
    );
    portfolioApi.publish.mockResolvedValue({
      data: {
        versionNumber: 2,
        portfolio: { ...examplePortfolio, title: "Published title from server" },
      },
    });
  });

  afterEach(() => {
    addBeforeUnload.mockClear();
    removeBeforeUnload.mockClear();
  });

  it("flag on: title field has an accessible name", async () => {
    isEditorUnsavedChangesEnabled.mockReturnValue(true);
    renderEditor();
    await screen.findByLabelText("Portfolio title");
  });

  it("flag off: title field has no aria-label (main parity)", async () => {
    isEditorUnsavedChangesEnabled.mockReturnValue(false);
    renderEditor();
    const titleInput = await screen.findByPlaceholderText("Portfolio title");
    expect(titleInput).not.toHaveAttribute("aria-label");
  });

  it("flag off: does not register beforeunload when dirty", async () => {
    isEditorUnsavedChangesEnabled.mockReturnValue(false);
    const user = userEvent.setup();
    renderEditor();
    const titleInput = await screen.findByPlaceholderText("Portfolio title");
    await user.clear(titleInput);
    await user.type(titleInput, "Dirty title");
    expect(
      addBeforeUnload.mock.calls.filter(([type]) => type === "beforeunload")
    ).toHaveLength(0);
  });

  it("flag on: registers beforeunload while dirty and cleans up after save", async () => {
    isEditorUnsavedChangesEnabled.mockReturnValue(true);
    const user = userEvent.setup();
    renderEditor();
    const titleInput = await screen.findByLabelText("Portfolio title");
    await user.clear(titleInput);
    await user.type(titleInput, "Dirty title");

    await waitFor(() => {
      expect(
        addBeforeUnload.mock.calls.some(([type]) => type === "beforeunload")
      ).toBe(true);
    });

    await user.click(screen.getByRole("button", { name: /save portfolio/i }));

    await waitFor(() => {
      expect(screen.queryByText("Unsaved changes")).not.toBeInTheDocument();
    });
  });

  it("flag on: back and preview ask once before leaving when dirty", async () => {
    isEditorUnsavedChangesEnabled.mockReturnValue(true);
    const user = userEvent.setup();
    renderEditor();
    const titleInput = await screen.findByLabelText("Portfolio title");
    await user.clear(titleInput);
    await user.type(titleInput, "Dirty title");

    await user.click(screen.getByRole("button", { name: /^back$/i }));
    expect(window.confirm).toHaveBeenCalledWith(EDITOR_LEAVE_CONFIRM_MESSAGE);

    window.confirm.mockClear();
    window.confirm.mockReturnValueOnce(false);
    await user.click(screen.getByRole("link", { name: /preview portfolio/i }));
    expect(window.confirm).toHaveBeenCalledTimes(1);
    expect(window.confirm).toHaveBeenCalledWith(EDITOR_LEAVE_CONFIRM_MESSAGE);
  });

  it("flag on: save merges server response without clobbering newer local edits", async () => {
    isEditorUnsavedChangesEnabled.mockReturnValue(true);
    portfolioApi.update.mockImplementation((_id, body) =>
      Promise.resolve({
        data: {
          portfolio: {
            ...examplePortfolio,
            title: body.title || "Server overwrote title",
            draftMode: true,
          },
        },
      })
    );
    const user = userEvent.setup();
    renderEditor();
    const titleInput = await screen.findByLabelText("Portfolio title");
    await user.clear(titleInput);
    await user.type(titleInput, "Local title A");
    await user.click(screen.getByRole("button", { name: /save portfolio/i }));

    await waitFor(() => {
      expect(portfolioApi.update).toHaveBeenCalled();
    });

    await user.clear(titleInput);
    await user.type(titleInput, "Local title B");
    expect(screen.getByDisplayValue("Local title B")).toBeInTheDocument();
  });

  it("flag on: publish keeps edits made during publish and marks draft not live", async () => {
    isEditorUnsavedChangesEnabled.mockReturnValue(true);
    let resolvePublish;
    portfolioApi.publish.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolvePublish = () =>
            resolve({
              data: {
                versionNumber: 2,
                portfolio: { ...examplePortfolio, title: "Published live on server" },
              },
            });
        })
    );
    const user = userEvent.setup();
    renderEditor();
    const titleInput = await screen.findByLabelText("Portfolio title");
    await user.clear(titleInput);
    await user.type(titleInput, "Before publish");

    await user.click(screen.getByRole("button", { name: /publish draft to live site/i }));
    const dialog = await screen.findByRole("dialog", { name: /publish draft/i });
    await user.click(within(dialog).getByRole("button", { name: /^publish$/i }));

    await user.clear(titleInput);
    await user.type(titleInput, "Still editing after publish");
    resolvePublish?.();

    await waitFor(() => {
      expect(portfolioApi.publish).toHaveBeenCalled();
    });
    expect(screen.getByDisplayValue("Still editing after publish")).toBeInTheDocument();
    expect(screen.getByText("Draft not live")).toBeInTheDocument();
  });

  it("flag on: publish without an existing draft does not show draft not live", async () => {
    isEditorUnsavedChangesEnabled.mockReturnValue(true);
    portfolioApi.getDraft.mockResolvedValue({
      data: {
        hasDraft: false,
        published: { ...examplePortfolio, publishedVersionNumber: 1, title: "Live title" },
        draft: null,
      },
    });
    portfolioApi.publish.mockResolvedValue({
      data: {
        versionNumber: 2,
        portfolio: { ...examplePortfolio, title: "Live title", publishedVersionNumber: 2 },
      },
    });
    const user = userEvent.setup();
    renderEditor();
    await screen.findByLabelText("Portfolio title");
    await user.click(screen.getByRole("button", { name: /publish draft to live site/i }));
    const dialog = await screen.findByRole("dialog", { name: /publish draft/i });
    await user.click(within(dialog).getByRole("button", { name: /^publish$/i }));
    await waitFor(() => expect(portfolioApi.publish).toHaveBeenCalled());
    expect(screen.queryByText("Draft not live")).not.toBeInTheDocument();
  });

  it("flag on: publish clears draft not live when publishing an existing unpublished draft", async () => {
    isEditorUnsavedChangesEnabled.mockReturnValue(true);
    portfolioApi.publish.mockResolvedValue({
      data: {
        versionNumber: 2,
        portfolio: {
          ...examplePortfolio,
          title: "Draft headline",
          publishedVersionNumber: 2,
          draftMode: false,
        },
      },
    });
    const user = userEvent.setup();
    renderEditor();
    expect(await screen.findByDisplayValue("Draft headline")).toBeInTheDocument();
    expect(screen.getByText("Draft not live")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /publish draft to live site/i }));
    const dialog = await screen.findByRole("dialog", { name: /publish draft/i });
    await user.click(within(dialog).getByRole("button", { name: /^publish$/i }));
    await waitFor(() => expect(portfolioApi.publish).toHaveBeenCalled());
    expect(screen.queryByText("Draft not live")).not.toBeInTheDocument();
  });

  it("flag on: edit during publish on an already-published portfolio marks draft not live", async () => {
    isEditorUnsavedChangesEnabled.mockReturnValue(true);
    let resolvePublish;
    portfolioApi.publish.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolvePublish = () =>
            resolve({
              data: {
                versionNumber: 3,
                portfolio: {
                  ...examplePortfolio,
                  title: "Draft headline",
                  publishedVersionNumber: 3,
                },
              },
            });
        })
    );
    const user = userEvent.setup();
    renderEditor();
    expect(await screen.findByText("Draft not live")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /publish draft to live site/i }));
    const dialog = await screen.findByRole("dialog", { name: /publish draft/i });
    await user.click(within(dialog).getByRole("button", { name: /^publish$/i }));
    const titleInput = await screen.findByLabelText("Portfolio title");
    await user.clear(titleInput);
    await user.type(titleInput, "New edit after live publish");
    resolvePublish?.();
    await waitFor(() => expect(portfolioApi.publish).toHaveBeenCalled());
    expect(screen.getByDisplayValue("New edit after live publish")).toBeInTheDocument();
    expect(screen.getByText("Draft not live")).toBeInTheDocument();
  });

  it("version history restore warns when editor has unsaved changes", async () => {
    const user = userEvent.setup();
    portfolioApi.listVersions.mockResolvedValue({
      data: { versions: [{ versionNumber: 2, publishedAt: "2026-01-01T00:00:00Z" }] },
    });

    render(
      <PortfolioVersionHistoryPanel
        portfolioId="example-id"
        draftsEnabled
        onDraftRestored={jest.fn()}
        hasUnsavedChanges
      />
    );

    await screen.findByText(/v2/i);
    await user.click(screen.getByRole("button", { name: /restore to draft/i }));

    expect(window.confirm).toHaveBeenCalledWith(
      expect.stringContaining(VERSION_REVERT_UNSAVED_WARNING)
    );
  });

  it("useEditorUnsavedChanges capture-phase link guard respects cancel", async () => {
    window.confirm = jest.fn(() => false);
    const user = userEvent.setup();
    render(<HookProbe enabled isDirty isSaving={false} />);
    expect(screen.getByTestId("guard-status")).toHaveTextContent("guarded");

    await user.click(screen.getByRole("link", { name: /^leave$/i }));
    expect(window.confirm).toHaveBeenCalledWith(EDITOR_LEAVE_CONFIRM_MESSAGE);
  });

  it("useEditorUnsavedChanges ignores external and same-page hash links", async () => {
    window.confirm = jest.fn(() => false);
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <HookProbe enabled isDirty isSaving={false} />
        <a href="https://example.test/elsewhere">External</a>
        <a href="#section-two">Hash</a>
      </MemoryRouter>
    );

    await user.click(screen.getByRole("link", { name: /^external$/i }));
    await user.click(screen.getByRole("link", { name: /^hash$/i }));
    expect(window.confirm).not.toHaveBeenCalled();
  });

  it("flag on: merges server save without clobbering edits made during save", async () => {
    isEditorUnsavedChangesEnabled.mockReturnValue(true);
    let resolveUpdate;
    portfolioApi.update.mockImplementation(
      () =>
        new Promise((resolve) => {
          resolveUpdate = () =>
            resolve({
              data: {
                portfolio: {
                  ...examplePortfolio,
                  title: "Server saved title",
                  draftMode: true,
                },
              },
            });
        })
    );
    const user = userEvent.setup();
    renderEditor();
    const titleInput = await screen.findByLabelText("Portfolio title");
    await user.clear(titleInput);
    await user.type(titleInput, "Submit title");
    await user.click(screen.getByRole("button", { name: /save portfolio/i }));

    await user.clear(titleInput);
    await user.type(titleInput, "Typed during save");
    resolveUpdate?.();

    await waitFor(() => {
      expect(screen.getByDisplayValue("Typed during save")).toBeInTheDocument();
    });
  });
});