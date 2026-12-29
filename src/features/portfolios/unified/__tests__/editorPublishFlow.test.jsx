import React from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import PortfolioEditor from "../PortfolioEditor";
import { AuthContext } from "@/shared/context/AuthContext";

jest.mock("react-toastify", () => ({
  toast: { error: jest.fn(), success: jest.fn(), info: jest.fn() },
}));

const { toast } = require("react-toastify");

jest.mock("@/shared/config/editorPublishFlow", () => ({
  isEditorPublishFlowEnabled: jest.fn(),
}));

const { isEditorPublishFlowEnabled } = require("@/shared/config/editorPublishFlow");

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

const examplePortfolio = {
  _id: "example-portfolio-id",
  template: "handyman",
  title: "Example Site",
  owner: "example-owner-id",
  slug: "",
  publishedVersionNumber: 0,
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

function renderEditor() {
  return render(
    <AuthContext.Provider value={auth}>
      <MemoryRouter initialEntries={["/portfolios/view/example-portfolio-id/edit"]}>
        <Routes>
          <Route path="/portfolios/view/:id/edit" element={<PortfolioEditor />} />
        </Routes>
      </MemoryRouter>
    </AuthContext.Provider>
  );
}

async function openPublishTab(user) {
  const publishTabs = await screen.findAllByRole("button", { name: /^publish$/i });
  await user.click(publishTabs[0]);
}

describe("editor publish flow flag", () => {
  beforeEach(() => {
    setMatchMedia(true);
    window.confirm = jest.fn(() => true);
    isEditorPublishFlowEnabled.mockReset();
    isEditorPublishFlowEnabled.mockReturnValue(false);
    toast.error.mockReset();
    portfolioApi.getDraft.mockReset();
    portfolioApi.getById.mockReset();
    portfolioApi.publish.mockReset();
    portfolioApi.update.mockReset();
    portfolioApi.getById.mockResolvedValue({ data: examplePortfolio });
    portfolioApi.getDraft.mockResolvedValue({
      data: {
        hasDraft: true,
        published: { ...examplePortfolio, publishedVersionNumber: 0 },
        draft: {
          portfolioId: examplePortfolio._id,
          source: "owner",
          approvalState: "pending_owner",
          title: "Example Site",
          slug: "",
          sections: examplePortfolio.sections,
        },
      },
    });
  });

  it("flag off: no public address field and legacy publish confirm", async () => {
    const user = userEvent.setup();
    renderEditor();
    await screen.findByDisplayValue("Example Site");
    await openPublishTab(user);
    expect(screen.queryByLabelText(/public address/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/never published/i)).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /publish draft to live site/i }));
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getByRole("heading", { name: /publish draft/i })).toBeInTheDocument();
    await user.click(within(dialog).getByRole("button", { name: /^cancel$/i }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  it("flag on: shows never-published copy and warns when slug is missing but opens publish dialog", async () => {
    isEditorPublishFlowEnabled.mockReturnValue(true);
    const user = userEvent.setup();
    renderEditor();
    await screen.findByDisplayValue("Example Site");
    expect(screen.getByText(/never published — your site is not live yet/i)).toBeInTheDocument();
    expect(
      screen.getByText(/this site has not been published yet/i)
    ).toBeInTheDocument();

    await openPublishTab(user);
    await user.click(screen.getByRole("button", { name: /publish draft to live site/i }));
    const dialog = await screen.findByRole("dialog", { name: /publish draft/i });
    expect(within(dialog).getByRole("status")).toHaveTextContent(/public address/i);
    expect(portfolioApi.publish).not.toHaveBeenCalled();
  });

  it("flag on: blocks publish for an invalid slug format", async () => {
    isEditorPublishFlowEnabled.mockReturnValue(true);
    const user = userEvent.setup();
    renderEditor();
    await screen.findByDisplayValue("Example Site");
    await openPublishTab(user);
    await user.type(screen.getByLabelText(/public address/i), "api");
    await user.click(screen.getByRole("button", { name: /publish draft to live site/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/reserved/i);
    expect(screen.queryByRole("dialog", { name: /publish draft/i })).not.toBeInTheDocument();
    expect(portfolioApi.publish).not.toHaveBeenCalled();
  });

  it("flag on: preserves hyphens while typing the public address", async () => {
    isEditorPublishFlowEnabled.mockReturnValue(true);
    const user = userEvent.setup();
    renderEditor();
    await screen.findByDisplayValue("Example Site");
    await openPublishTab(user);
    const slugInput = screen.getByLabelText(/public address/i);
    await user.type(slugInput, "my-business");
    expect(slugInput).toHaveValue("my-business");
  });

  it("flag on: save includes slug in update payload when valid", async () => {
    isEditorPublishFlowEnabled.mockReturnValue(true);
    portfolioApi.update.mockResolvedValue({
      data: { portfolio: { ...examplePortfolio, slug: "acme-demo" } },
    });
    const user = userEvent.setup();
    renderEditor();
    await screen.findByDisplayValue("Example Site");
    await openPublishTab(user);
    await user.type(screen.getByLabelText(/public address/i), "acme-demo");
    await user.click(screen.getByRole("button", { name: /save portfolio/i }));

    await waitFor(() => {
      expect(portfolioApi.update).toHaveBeenCalledWith("example-portfolio-id", { slug: "acme-demo" });
    });
  });

  it("flag on: shows duplicate slug errors beside the field without a toast", async () => {
    isEditorPublishFlowEnabled.mockReturnValue(true);
    portfolioApi.update.mockRejectedValueOnce({
      response: { status: 409, data: { error: "Slug taken" } },
    });
    const user = userEvent.setup();
    renderEditor();
    await screen.findByDisplayValue("Example Site");
    await openPublishTab(user);
    await user.type(screen.getByLabelText(/public address/i), "acme-demo");
    await user.click(screen.getByRole("button", { name: /save portfolio/i }));
    expect(await screen.findByRole("alert")).toHaveTextContent(/already in use/i);
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("flag off: surfaces 409 save errors with a toast like legacy main", async () => {
    const user = userEvent.setup();
    portfolioApi.update.mockRejectedValueOnce({
      response: { status: 409, data: { error: "Slug taken" } },
    });
    renderEditor();
    const titleInput = await screen.findByPlaceholderText("Portfolio title");
    await user.clear(titleInput);
    await user.type(titleInput, "Edited title");
    await user.click(screen.getByRole("button", { name: /save portfolio/i }));
    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith("Slug taken");
    });
  });

  it("flag on: slug save merges only slug and keeps unsaved title edits", async () => {
    isEditorPublishFlowEnabled.mockReturnValue(true);
    portfolioApi.update.mockImplementation((_id, body) => {
      if (body.slug && Object.keys(body).length === 1) {
        return Promise.resolve({
          data: {
            portfolio: {
              ...examplePortfolio,
              slug: body.slug,
              title: "Server overwrote title",
            },
          },
        });
      }
      return Promise.resolve({
        data: {
          portfolio: {
            ...examplePortfolio,
            slug: body.slug || examplePortfolio.slug,
            title: body.title,
          },
        },
      });
    });
    const user = userEvent.setup();
    renderEditor();
    const titleInput = await screen.findByPlaceholderText("Portfolio title");
    await user.clear(titleInput);
    await user.type(titleInput, "Local title edit");
    await openPublishTab(user);
    await user.type(screen.getByLabelText(/public address/i), "acme-demo");
    await user.click(screen.getByRole("button", { name: /save portfolio/i }));

    await waitFor(() => {
      expect(portfolioApi.update).toHaveBeenCalledWith("example-portfolio-id", { slug: "acme-demo" });
    });
    expect(screen.getByDisplayValue("Local title edit")).toBeInTheDocument();
  });

  it("flag on: publish waits for a pending manual slug save before going live", async () => {
    isEditorPublishFlowEnabled.mockReturnValue(true);
    let resolveSlugSave;
    portfolioApi.update.mockImplementation((_id, body) => {
      if (body.slug && Object.keys(body).length === 1) {
        return new Promise((resolve) => {
          resolveSlugSave = () =>
            resolve({
              data: { portfolio: { ...examplePortfolio, slug: body.slug } },
            });
        });
      }
      return Promise.resolve({
        data: { portfolio: { ...examplePortfolio, title: body.title } },
      });
    });
    portfolioApi.publish.mockResolvedValue({
      data: {
        versionNumber: 1,
        portfolio: { ...examplePortfolio, slug: "acme-demo" },
      },
    });

    const user = userEvent.setup();
    renderEditor();
    await screen.findByDisplayValue("Example Site");
    await openPublishTab(user);
    await user.type(screen.getByLabelText(/public address/i), "acme-demo");
    void user.click(screen.getByRole("button", { name: /save portfolio/i }));

    await waitFor(() => {
      expect(portfolioApi.update.mock.calls.some(([, body]) => body.slug === "acme-demo")).toBe(
        true
      );
    });

    await user.click(screen.getByRole("button", { name: /publish draft to live site/i }));
    const dialog = await screen.findByRole("dialog", { name: /publish draft/i });
    await user.click(within(dialog).getByRole("button", { name: /^publish$/i }));

    expect(portfolioApi.publish).not.toHaveBeenCalled();
    resolveSlugSave();
    await waitFor(() => {
      expect(portfolioApi.publish).toHaveBeenCalledWith("example-portfolio-id");
    });
  });

  it("flag on: surfaces toast on 409 during content save", async () => {
    isEditorPublishFlowEnabled.mockReturnValue(true);
    portfolioApi.update.mockRejectedValueOnce({
      response: { status: 409, data: { error: "Draft version conflict" } },
    });
    const user = userEvent.setup();
    renderEditor();
    const titleInput = await screen.findByPlaceholderText("Portfolio title");
    await user.clear(titleInput);
    await user.type(titleInput, "Edited title");
    await user.click(screen.getByRole("button", { name: /save portfolio/i }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith("Draft version conflict");
    });
  });

  it("flag on: ignores duplicate slug save clicks while the first save is in flight", async () => {
    isEditorPublishFlowEnabled.mockReturnValue(true);
    let resolveSlugSave;
    portfolioApi.update.mockImplementation((_id, body) => {
      if (body.slug && Object.keys(body).length === 1) {
        return new Promise((resolve) => {
          resolveSlugSave = () =>
            resolve({
              data: { portfolio: { ...examplePortfolio, slug: body.slug } },
            });
        });
      }
      return Promise.resolve({ data: { portfolio: examplePortfolio } });
    });
    const user = userEvent.setup();
    renderEditor();
    await screen.findByDisplayValue("Example Site");
    await openPublishTab(user);
    await user.type(screen.getByLabelText(/public address/i), "acme-demo");
    const saveButton = screen.getByRole("button", { name: /save portfolio/i });
    await user.click(saveButton);
    await user.click(saveButton);
    expect(portfolioApi.update.mock.calls.filter(([, body]) => body.slug).length).toBe(1);
    resolveSlugSave();
    await waitFor(() => {
      expect(toast.success).toHaveBeenCalled();
    });
  });

  it("flag on: publishes after valid slug and shows post-publish links", async () => {
    isEditorPublishFlowEnabled.mockReturnValue(true);
    portfolioApi.update.mockResolvedValue({
      data: { portfolio: { ...examplePortfolio, slug: "acme-demo", title: "Example Site" } },
    });
    portfolioApi.publish.mockResolvedValue({
      data: {
        versionNumber: 1,
        portfolio: { ...examplePortfolio, slug: "acme-demo", title: "Example Site" },
      },
    });

    const user = userEvent.setup();
    renderEditor();
    await screen.findByDisplayValue("Example Site");
    await openPublishTab(user);

    const slugInput = screen.getByLabelText(/public address/i);
    await user.type(slugInput, "acme-demo");

    await user.click(screen.getByRole("button", { name: /publish draft to live site/i }));
    const dialog = await screen.findByRole("dialog", { name: /publish draft/i });
    await user.click(within(dialog).getByRole("button", { name: /^publish$/i }));

    await waitFor(() => {
      expect(portfolioApi.update).toHaveBeenCalledWith("example-portfolio-id", { slug: "acme-demo" });
      expect(portfolioApi.publish).toHaveBeenCalledWith("example-portfolio-id");
    });
    expect(await screen.findByRole("link", { name: /open public site/i })).toHaveAttribute(
      "href",
      "https://acme-demo.findvirtual.me"
    );
    expect(
      screen.getByRole("link", { name: /manage custom domain/i })
    ).toHaveAttribute("href", "/profile?tab=Domain%20Management&portfolioId=example-portfolio-id");
    expect(screen.getByText(/published — open your live site/i)).toBeInTheDocument();
  });
});