import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Github, Globe, Instagram, Linkedin, Twitter } from "lucide-react";
import { usePortfolioView } from "../context/PortfolioViewContext";
import { sanitizeHttpHref } from "./featureUrlUtils";
import { isPublicViewCurrentContentEnabled } from "@/shared/config/publicViewCurrentContent";

const PORTFOLIO_SOCIAL_KEYS = ["github", "twitter", "linkedin", "instagram", "website"];

function portfolioHasCurrentSocialLinks(links) {
  if (!links || typeof links !== "object") return false;
  return PORTFOLIO_SOCIAL_KEYS.some((key) => String(links[key] || "").trim());
}

function normalizeLegacySocialLinks(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) return null;
  const links = payload.links ?? payload;
  if (!links || typeof links !== "object" || Array.isArray(links)) return null;
  return links;
}

const PLATFORM_META = {
  github: { label: "GitHub", Icon: Github },
  twitter: { label: "Twitter", Icon: Twitter },
  linkedin: { label: "LinkedIn", Icon: Linkedin },
  instagram: { label: "Instagram", Icon: Instagram },
  website: { label: "Website", Icon: Globe },
};

const DEFAULT_PLATFORMS = Object.freeze({
  github: true,
  twitter: true,
  linkedin: true,
  instagram: false,
  website: true,
});

function normalizePlatforms(platforms = {}) {
  const out = { ...DEFAULT_PLATFORMS };
  for (const key of Object.keys(PLATFORM_META)) {
    if (platforms[key] === true || platforms[key] === false) {
      out[key] = platforms[key];
    }
  }
  return out;
}

const PREVIEW_PLACEHOLDER_LINKS = Object.freeze({
  github: "https://github.com/example",
  twitter: "https://example.test/x",
  linkedin: "https://linkedin.com/in/example",
  instagram: "https://example.test/instagram",
  website: "https://example.test",
});

export default function SocialLinksBlock({ template, editorPreview, ...data }) {
  const ctx = usePortfolioView();
  const portfolioId = ctx?.portfolioId;
  const fallbackLinks = ctx?.socialLinks || {};
  const currentContentEnabled = isPublicViewCurrentContentEnabled();
  const portfolioHasLinks = portfolioHasCurrentSocialLinks(fallbackLinks);
  const skipLegacySocialFetch = currentContentEnabled && portfolioHasLinks;
  const [remoteLinks, setRemoteLinks] = useState(null);
  const [remoteLinksPortfolioId, setRemoteLinksPortfolioId] = useState(null);
  const [loading, setLoading] = useState(
    Boolean(portfolioId) && !editorPreview && !(currentContentEnabled && portfolioHasLinks)
  );

  const platforms = useMemo(
    () => normalizePlatforms(data.platforms || data.showPlatforms),
    [data.platforms, data.showPlatforms]
  );

  const title = data.sectionTitle || data.title || "Connect";

  useEffect(() => {
    if (!portfolioId || editorPreview) {
      setLoading(false);
      return undefined;
    }
    if (currentContentEnabled && portfolioHasLinks) {
      setRemoteLinks(null);
      setRemoteLinksPortfolioId(null);
      setLoading(false);
      return undefined;
    }
    let cancelled = false;
    if (currentContentEnabled) setLoading(true);
    const base = import.meta.env.VITE_BACKEND_API || "";
    axios
      .get(`${base}/api/social-links/${portfolioId}`)
      .then((res) => {
        if (!cancelled) {
          if (currentContentEnabled) {
            setRemoteLinks(normalizeLegacySocialLinks(res.data));
            setRemoteLinksPortfolioId(portfolioId);
          } else {
            setRemoteLinks(res.data?.links || {});
          }
        }
      })
      .catch(() => {
        if (!cancelled) {
          setRemoteLinks(null);
          if (currentContentEnabled) setRemoteLinksPortfolioId(null);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [portfolioId, editorPreview, currentContentEnabled, skipLegacySocialFetch]);

  const remoteForPortfolio =
    remoteLinksPortfolioId === portfolioId && remoteLinks && typeof remoteLinks === "object"
      ? remoteLinks
      : null;

  let linkMap;
  if (editorPreview) {
    linkMap = { ...PREVIEW_PLACEHOLDER_LINKS, ...fallbackLinks };
  } else if (currentContentEnabled && portfolioHasCurrentSocialLinks(fallbackLinks)) {
    linkMap = fallbackLinks;
  } else if (!currentContentEnabled && remoteLinks && typeof remoteLinks === "object") {
    linkMap = remoteLinks;
  } else if (remoteForPortfolio) {
    linkMap = remoteForPortfolio;
  } else {
    linkMap = fallbackLinks;
  }

  const entries = Object.keys(PLATFORM_META)
    .filter((key) => platforms[key])
    .map((key) => {
      const raw = linkMap?.[key];
      const href =
        sanitizeHttpHref(raw) ||
        (editorPreview ? sanitizeHttpHref(PREVIEW_PLACEHOLDER_LINKS[key]) : null);
      return href ? { key, href, ...PLATFORM_META[key] } : null;
    })
    .filter(Boolean);

  if (!loading && entries.length === 0 && !editorPreview) return null;

  const isPM = template === "projectManager" || template === "dataScientist" || template === "agent";
  const sectionClass = isPM ? "py-12 bg-slate-800/40" : "py-12 bg-gray-50";

  return (
    <section className={sectionClass} data-testid="social-links-block">
      <div className="max-w-4xl mx-auto px-4 text-center">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">{title}</h2>
        {loading ? (
          <p className="text-sm text-gray-500">Loading links…</p>
        ) : (
          <ul className="flex flex-wrap justify-center gap-4">
            {entries.map(({ key, href, label, Icon }) => (
              <li key={key}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2 text-sm font-medium text-gray-800 shadow-sm hover:border-blue-300 dark:border-neutral-600 dark:bg-neutral-900 dark:text-neutral-100"
                  aria-label={label}
                >
                  <Icon className="h-4 w-4" aria-hidden />
                  {label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}