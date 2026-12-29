import { mergeNavBrandDefaults } from "./PortfolioNavBrand";
import {
  SECTION_DISPLAY_LABEL_KEY,
  sectionDataForPersistenceCompare,
} from "./portfolioEditorSections";
import { isEditorNavigatorEnabled } from "./editorNavigatorFlag";

/** Fields returned on draft-mode PATCH / section CRUD (overlay only). */
export const DRAFT_PORTFOLIO_OVERLAY_KEYS = [
  "title",
  "slug",
  "visibility",
  "hideBranding",
  "socialLinks",
  "themeId",
  "themeTokens",
  "layoutMode",
  "pageBannerDefaults",
  "navBrand",
  "subUserSettings",
  "sections",
];

export function mergeDraftMutationPortfolio(current, incoming) {
  if (!incoming) return current ?? null;
  if (!current) return { ...incoming };
  const merged = { ...current };
  for (const key of DRAFT_PORTFOLIO_OVERLAY_KEYS) {
    if (incoming[key] !== undefined) {
      merged[key] = incoming[key];
    }
  }
  if (incoming._id !== undefined) {
    merged._id = incoming._id;
  }
  return merged;
}

export function extractDraftComparable(doc) {
  if (!doc) return null;
  const includeEditorLabel = isEditorNavigatorEnabled();
  return {
    title: doc.title || "",
    socialLinks: doc.socialLinks || {},
    sections: (doc.sections || []).map((section) => ({
      _id: section._id || "",
      type: section.type,
      order: section.order,
      visible: section.visible !== false,
      data: sectionDataForPersistenceCompare(section.data, { includeEditorLabel }),
    })),
    themeId: doc.themeId || "",
    themeTokens: doc.themeTokens || {},
    layoutMode: doc.layoutMode || "",
    pageBannerDefaults: doc.pageBannerDefaults || {},
    navBrand: mergeNavBrandDefaults(doc.navBrand),
  };
}

export function draftContentEquals(a, b) {
  return (
    JSON.stringify(extractDraftComparable(a)) === JSON.stringify(extractDraftComparable(b))
  );
}

function sectionDraftComparable(section) {
  if (!section) return null;
  return extractDraftComparable({ sections: [section] }).sections[0];
}

/** Reapply in-flight local edits (latest vs submitted) on top of the server mutation result. */
export function reconcilePortfolioAfterServerSave({ latest, submitted, server }) {
  if (!server) return latest ?? submitted ?? null;
  if (!latest || !submitted) {
    return mergeDraftMutationPortfolio(latest ?? submitted, server);
  }

  const result = mergeDraftMutationPortfolio(submitted, server);

  for (const key of DRAFT_PORTFOLIO_OVERLAY_KEYS) {
    if (key === "sections") continue;
    if (JSON.stringify(latest[key]) !== JSON.stringify(submitted[key])) {
      result[key] = latest[key];
    }
  }

  const submittedById = new Map(
    (submitted.sections || []).filter((s) => s?._id).map((s) => [s._id, s])
  );
  const latestById = new Map(
    (latest.sections || []).filter((s) => s?._id).map((s) => [s._id, s])
  );
  const serverById = new Map(
    (server.sections || []).filter((s) => s?._id).map((s) => [s._id, s])
  );

  const orderedIds = (server.sections || []).map((s) => s._id).filter(Boolean);
  const mergedSections = orderedIds.map((id) => {
    const serverSection = serverById.get(id);
    const latestSection = latestById.get(id);
    const submittedSection = submittedById.get(id);
    if (!latestSection || !submittedSection) return serverSection;
    if (
      JSON.stringify(sectionDraftComparable(latestSection)) !==
      JSON.stringify(sectionDraftComparable(submittedSection))
    ) {
      return { ...serverSection, ...latestSection, data: latestSection.data };
    }
    return serverSection;
  });

  for (const [id, latestSection] of latestById) {
    if (serverById.has(id)) continue;
    const submittedSection = submittedById.get(id);
    if (
      !submittedSection ||
      JSON.stringify(sectionDraftComparable(latestSection)) !==
        JSON.stringify(sectionDraftComparable(submittedSection))
    ) {
      mergedSections.push(latestSection);
    }
  }

  result.sections = mergedSections;

  return result;
}

export function portfolioServerSavedBaseline(submitted, server) {
  if (!server) return submitted ?? null;
  return mergeDraftMutationPortfolio(submitted, server);
}

export function workingPortfolioFromDraftDetail({ published, draft, hasDraft }) {
  if (!published) return null;
  if (!hasDraft || !draft) {
    return JSON.parse(JSON.stringify(published));
  }

  return mergeDraftMutationPortfolio(published, {
    ...draft,
    _id: published._id || draft.portfolioId,
  });
}

export function draftMetaFromDetail({ published, draft, hasDraft }) {
  if (!hasDraft || !draft) {
    return {
      hasUnpublishedDraft: false,
      source: "owner",
      approvalState: null,
    };
  }
  const source = draft.source || "owner";
  const approvalState = draft.approvalState || null;
  const differsFromPublished = published ? !draftContentEquals(published, draft) : true;
  const hasUnpublishedDraft = published ? differsFromPublished : true;

  return {
    hasUnpublishedDraft,
    source,
    approvalState,
  };
}

export function draftMetaFromMutationResponse(savedPortfolio, publishedBaseline) {
  if (!savedPortfolio?.draftMode) {
    return { hasUnpublishedDraft: false, source: "owner", approvalState: null };
  }
  const draft = savedPortfolio.workingDraft || savedPortfolio;
  return draftMetaFromDetail({
    published: publishedBaseline,
    draft,
    hasDraft: true,
  });
}

export function formatDraftSourceLabel(source) {
  switch (source) {
    case "ai":
      return "AI";
    case "api":
      return "API";
    case "owner":
    default:
      return "Owner";
  }
}

export function formatApprovalState(state) {
  if (!state) return null;
  switch (state) {
    case "pending_owner":
      return "Pending your approval";
    case "approved":
      return "Approved";
    case "rejected":
      return "Rejected";
    default:
      return state;
  }
}

/** Owner-authored drafts should not show AI/API-style “pending approval” copy. */
export function draftApprovalLabel(approvalState, draftSource) {
  if (approvalState !== "pending_owner") return null;
  if (draftSource === "ai" || draftSource === "api") {
    return formatApprovalState(approvalState);
  }
  return null;
}