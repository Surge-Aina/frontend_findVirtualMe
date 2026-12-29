import {
  draftApprovalLabel,
  draftContentEquals,
  draftMetaFromDetail,
  mergeDraftMutationPortfolio,
  portfolioServerSavedBaseline,
  reconcilePortfolioAfterServerSave,
} from "../portfolioDraftEditor";

const published = {
  _id: "pub-1",
  template: "agent",
  owner: "owner-1",
  title: "Live title",
  sections: [{ _id: "s1", type: "hero", order: 0, visible: true, data: { title: "H" } }],
  themeId: "aurora",
  layoutMode: "stacked",
};

const partialDraftResponse = {
  _id: "pub-1",
  title: "Live title",
  sections: published.sections,
  draftMode: true,
};

describe("mergeDraftMutationPortfolio", () => {
  it("preserves template, owner, and other live-only fields", () => {
    const merged = mergeDraftMutationPortfolio(published, {
      ...partialDraftResponse,
      title: "Draft title",
    });
    expect(merged.template).toBe("agent");
    expect(merged.owner).toBe("owner-1");
    expect(merged.title).toBe("Draft title");
  });
});

describe("draftMetaFromDetail", () => {
  it("does not mark unpublished when draft is approved and matches published", () => {
    const { _id, template: _template, owner: _owner, ...editable } = published;
    const meta = draftMetaFromDetail({
      published,
      draft: {
        ...editable,
        approvalState: "approved",
        source: "owner",
      },
      hasDraft: true,
    });
    expect(meta.hasUnpublishedDraft).toBe(false);
    expect(draftContentEquals(published, editable)).toBe(true);
  });

  it("does not mark unpublished when approval is pending but content matches live", () => {
    const { _id, template: _template, owner: _owner, ...editable } = published;
    const meta = draftMetaFromDetail({
      published,
      draft: {
        ...editable,
        approvalState: "pending_owner",
        source: "ai",
      },
      hasDraft: true,
    });
    expect(meta.hasUnpublishedDraft).toBe(false);
    expect(meta.source).toBe("ai");
  });

  it("marks unpublished when approved but content differs", () => {
    const meta = draftMetaFromDetail({
      published,
      draft: {
        title: "Different draft",
        sections: published.sections,
        approvalState: "approved",
        source: "owner",
      },
      hasDraft: true,
    });
    expect(meta.hasUnpublishedDraft).toBe(true);
  });
});

describe("reconcilePortfolioAfterServerSave", () => {
  it("reapplies in-flight title edits on top of the server snapshot", () => {
    const submitted = { ...published, title: "Submitted title" };
    const latest = { ...submitted, title: "Typed after submit" };
    const server = { ...published, title: "Saved on server", draftMode: true };
  const reconciled = reconcilePortfolioAfterServerSave({ latest, submitted, server });
    expect(reconciled.title).toBe("Typed after submit");
    expect(portfolioServerSavedBaseline(submitted, server).title).toBe("Saved on server");
  });

  it("matches sections by id when reapplying in-flight section edits", () => {
    const submitted = {
      ...published,
      sections: [
        {
          _id: "s1",
          type: "hero",
          order: 0,
          visible: true,
          data: { title: "Submitted hero" },
        },
      ],
    };
    const latest = {
      ...submitted,
      sections: [
        {
          _id: "s1",
          type: "hero",
          order: 0,
          visible: true,
          data: { title: "Later hero" },
        },
      ],
    };
    const server = {
      ...published,
      draftMode: true,
      sections: [
        {
          _id: "s1",
          type: "hero",
          order: 0,
          visible: true,
          data: { title: "Server hero" },
        },
      ],
    };
    const reconciled = reconcilePortfolioAfterServerSave({ latest, submitted, server });
    expect(reconciled.sections[0].data.title).toBe("Later hero");
    expect(portfolioServerSavedBaseline(submitted, server).sections[0].data.title).toBe(
      "Server hero"
    );
  });

  it("reports pending edits after publish when reconciled copy diverges", () => {
    const submitted = { ...published, title: "Published request" };
    const latest = { ...submitted, title: "Still editing" };
    const server = { ...published, title: "Published live", draftMode: false };
    const reconciled = reconcilePortfolioAfterServerSave({ latest, submitted, server });
    const baseline = portfolioServerSavedBaseline(submitted, server);
    expect(draftContentEquals(reconciled, baseline)).toBe(false);
  });
});

describe("draftApprovalLabel", () => {
  it("hides pending copy for owner-authored drafts", () => {
    expect(draftApprovalLabel("pending_owner", "owner")).toBeNull();
  });

  it("shows pending copy for AI and API drafts", () => {
    expect(draftApprovalLabel("pending_owner", "ai")).toBe("Pending your approval");
    expect(draftApprovalLabel("pending_owner", "api")).toBe("Pending your approval");
  });
});