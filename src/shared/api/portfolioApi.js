import axios from "axios";
import axiosAuth from "./axiosAuth";

const BASE = "/api/portfolios";

let siteDraftsKnownDisabled = false;
let featureComponentsKnownDisabled = false;

/** @internal Tests only */
export function resetSiteDraftsProbeCache() {
  siteDraftsKnownDisabled = false;
}

/** @internal Tests only */
export function resetFeatureComponentsProbeCache() {
  featureComponentsKnownDisabled = false;
}

export function isFeatureComponentsProbeSkipped() {
  return featureComponentsKnownDisabled;
}

export function isSiteDraftsProbeSkipped() {
  return siteDraftsKnownDisabled;
}

const DRAFTS_DISABLED_REJECTION = Object.freeze({
  response: { status: 404, data: { code: "DRAFTS_DISABLED", error: "Site drafts are not enabled" } },
});

const FEATURE_COMPONENTS_DISABLED_REJECTION = Object.freeze({
  response: {
    status: 404,
    data: { code: "FEATURE_COMPONENTS_DISABLED", error: "Feature components are not enabled" },
  },
});

export const portfolioApi = {
  // Public
  getById: (id, config) => axiosAuth.get(`${BASE}/${id}`, config),
  getBySlug: (slug, config) => axiosAuth.get(`${BASE}/slug/${slug}`, config),
  listPublic: (template) => {
    const params = template ? `?template=${template}` : "";
    return axios.get(`${import.meta.env.VITE_BACKEND_API}${BASE}/public/list${params}`);
  },
  getComponents: (siteId) => {
    if (featureComponentsKnownDisabled) {
      return Promise.reject(FEATURE_COMPONENTS_DISABLED_REJECTION);
    }
    return axiosAuth
      .get(`${BASE}/components`, { params: { siteId } })
      .catch((err) => {
        if (isFeatureComponentsDisabledError(err)) {
          featureComponentsKnownDisabled = true;
        }
        throw err;
      });
  },

  getBlockTypes: (template, options = {}) => {
    const query = new URLSearchParams();
    if (template) query.set("template", template);
    if (options.mode) query.set("mode", options.mode);
    const params = query.toString() ? `?${query.toString()}` : "";
    return axios.get(`${import.meta.env.VITE_BACKEND_API}${BASE}/block-types${params}`);
  },

  // Authenticated
  getMine: () => axiosAuth.get(`${BASE}/mine`),
  listAdmin: (params) => axiosAuth.get(`${BASE}/admin`, { params }),
  create: (template, data = {}) => axiosAuth.post(BASE, { template, ...data }),
  createAgent: (data = {}) => axiosAuth.post(`${BASE}/agent`, data),
  generateAgent: (data = {}) => axiosAuth.post(`${BASE}/agent/generate`, data),
  proposeAgentEdit: (id, data = {}) => axiosAuth.post(`${BASE}/${id}/agent-edit`, data),
  update: (id, data) => axiosAuth.patch(`${BASE}/${id}`, data),
  updateSection: (id, sectionId, data) =>
    axiosAuth.patch(`${BASE}/${id}/sections/${sectionId}`, { data }),
  addSection: (id, type, data, order) =>
    axiosAuth.post(`${BASE}/${id}/sections`, { type, data, order }),
  removeSection: (id, sectionId) =>
    axiosAuth.delete(`${BASE}/${id}/sections/${sectionId}`),
  reorderSections: (id, orderedIds) =>
    axiosAuth.patch(`${BASE}/${id}/reorder`, { orderedIds }),
  toggleVisibility: (id) => axiosAuth.patch(`${BASE}/${id}/visibility`),
  toggleBranding: (id) => axiosAuth.patch(`${BASE}/${id}/branding`),
  delete: (id) => axiosAuth.delete(`${BASE}/${id}`),

  getDraft: (id) => {
    if (siteDraftsKnownDisabled) {
      return Promise.reject(DRAFTS_DISABLED_REJECTION);
    }
    return axiosAuth.get(`${BASE}/${id}/draft`).catch((err) => {
      if (isPortfolioDraftsDisabledError(err)) {
        siteDraftsKnownDisabled = true;
      }
      throw err;
    });
  },
  publish: (id) => axiosAuth.post(`${BASE}/${id}/publish`),
  listVersions: (id) => axiosAuth.get(`${BASE}/${id}/versions`),
  getVersion: (id, versionNumber) => axiosAuth.get(`${BASE}/${id}/versions/${versionNumber}`),
  getVersionDiff: (id, versionNumber, { against = "draft" } = {}) =>
    axiosAuth.get(`${BASE}/${id}/versions/${versionNumber}/diff`, {
      params: { against: String(against) },
    }),
  revertVersion: (id, versionNumber) =>
    axiosAuth.post(`${BASE}/${id}/versions/${versionNumber}/revert`),
};

export const CODE_EXPORT_DISABLED_MESSAGE = "Code export is not enabled on the server.";

/**
 * @param {string | undefined} header
 * @returns {string | null}
 */
export function parseContentDispositionFilename(header) {
  if (!header || typeof header !== "string") return null;

  const star = /filename\*=UTF-8''([^;]+)/i.exec(header);
  if (star?.[1]) {
    try {
      const decoded = decodeURIComponent(star[1].trim());
      return sanitizeDownloadFilename(decoded);
    } catch {
      /* fall through */
    }
  }

  const quoted = /filename="([^"]+)"/i.exec(header);
  if (quoted?.[1]) {
    return sanitizeDownloadFilename(quoted[1]);
  }

  const bare = /filename=([^;\s]+)/i.exec(header);
  if (bare?.[1]) {
    return sanitizeDownloadFilename(bare[1].replace(/^["']|["']$/g, ""));
  }

  return null;
}

function sanitizeDownloadFilename(name) {
  const trimmed = String(name || "").trim();
  if (!trimmed) return null;
  const base = trimmed.split(/[/\\]/).pop() || "";
  const safe = base.replace(/[^\w.-]+/g, "-").replace(/^-+|-+$/g, "");
  return safe || null;
}

async function parseErrorBodyFromAxiosError(err) {
  const status = err?.response?.status;
  const data = err?.response?.data;
  if (data instanceof Blob) {
    try {
      const text = await data.text();
      return { status, data: JSON.parse(text) };
    } catch {
      return { status, data: null };
    }
  }
  return { status, data };
}

export function isCodeExportDisabledError(err) {
  if (err?.code === "FEATURE_CODE_EXPORT_DISABLED") return true;
  const status = err?.response?.status;
  const payload = err?.response?.data;
  if (status !== 404 || !payload) return false;
  if (payload instanceof Blob) return false;
  return (
    payload.code === "FEATURE_CODE_EXPORT_DISABLED" ||
    payload.error === "FEATURE_CODE_EXPORT_DISABLED"
  );
}

/**
 * Authenticated ZIP download (Authorization header only — never tokens in the URL).
 */
export async function downloadSiteCodeExport(portfolioId, { source = "published" } = {}) {
  try {
    const res = await axiosAuth.get(`${BASE}/${portfolioId}/export`, {
      params: { source, format: "zip" },
      responseType: "blob",
    });

    const filename =
      parseContentDispositionFilename(res.headers?.["content-disposition"]) || "site-export.zip";
    const blob =
      res.data instanceof Blob ? res.data : new Blob([res.data], { type: "application/zip" });
    const objectUrl = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = objectUrl;
    anchor.download = filename;
    anchor.rel = "noopener";
    anchor.style.display = "none";
    document.body.appendChild(anchor);
    try {
      anchor.click();
    } finally {
      anchor.remove();
    }
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    return { filename };
  } catch (err) {
    const { status, data } = await parseErrorBodyFromAxiosError(err);
    if (
      status === 404 &&
      (data?.code === "FEATURE_CODE_EXPORT_DISABLED" || data?.error === "FEATURE_CODE_EXPORT_DISABLED")
    ) {
      const disabled = new Error(CODE_EXPORT_DISABLED_MESSAGE);
      disabled.code = "FEATURE_CODE_EXPORT_DISABLED";
      throw disabled;
    }
    if (data?.error && typeof data.error === "string") {
      throw new Error(data.error);
    }
    throw err;
  }
}

export function isPortfolioDraftsDisabledError(err) {
  return err?.response?.status === 404 && err?.response?.data?.code === "DRAFTS_DISABLED";
}

export function isFeatureComponentsDisabledError(err) {
  return err?.response?.status === 404 && err?.response?.data?.code === "FEATURE_COMPONENTS_DISABLED";
}

export function isVersionDiffDisabledError(err) {
  return err?.response?.status === 404 && err?.response?.data?.code === "FEATURE_VERSION_DIFF_DISABLED";
}
