import { FaPhone } from "react-icons/fa";
import { isMeaningfulContactValue } from "./contactDisplay";
import { humanizeSlugLabel, pickPublicCopy } from "./generatedCopy";
import { isSanitizeHeroLinksEnabled } from "../sanitizeHeroLinksFlag";
import { sanitizeHeroCtaHref } from "./featureUrlUtils";
import { BlockImage } from "../BlockImage";
import { isSanitizeBlockImagesEnabled } from "../sanitizeBlockImagesFlag";
import { blockBackgroundImageSrc, blockImageSlot } from "../blockImageSrc";

function linkPropsForHref(h) {
  if (/^https?:\/\//i.test(h)) {
    return { href: h, target: "_blank", rel: "noopener noreferrer" };
  }
  return { href: h };
}

/** In-page anchors, mailto, tel stay same-tab; http(s) opens new tab. */
export function heroLinkProps(href, defaultAnchor) {
  const resolvedDefault =
    defaultAnchor !== undefined && defaultAnchor !== null
      ? String(defaultAnchor).trim()
      : "";

  if (isSanitizeHeroLinksEnabled()) {
    const raw = href != null && String(href).trim() ? String(href).trim() : "";
    const fallback = resolvedDefault || "#";
    const safe = raw ? sanitizeHeroCtaHref(raw) : null;
    const h = safe || fallback;
    return linkPropsForHref(h);
  }

  const legacyInput =
    defaultAnchor !== undefined && defaultAnchor !== null ? href || defaultAnchor : href;
  const h = (legacyInput && String(legacyInput).trim()) || "#";
  return linkPropsForHref(h);
}

const healthcareVariant = (data) => {
  const backgroundImage = blockBackgroundImageSrc(data.backgroundImage);
  return (
  <section
    className="relative bg-gradient-to-br from-blue-700 to-blue-900 text-white pt-30 pb-20"
    style={
      backgroundImage
        ? {
            backgroundImage: `url(${backgroundImage})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }
        : undefined
    }
  >
    {backgroundImage && <div className="absolute inset-0 bg-black/40" />}
    <div className="relative max-w-7xl mx-auto px-4 text-center">
      <BlockImage src={data.logoImage} alt="" className="h-20 mx-auto mb-6 object-contain" />
      <h1 className="text-4xl md:text-6xl font-bold mb-4">{data.practiceName}</h1>
      {data.tagline && <p className="text-xl md:text-2xl mb-4 text-blue-100">{data.tagline}</p>}
      {data.description && <p className="text-lg max-w-2xl mx-auto mb-8 text-blue-100">{data.description}</p>}
      <div className="flex flex-wrap gap-4 justify-center">
        {data.primaryButtonText && (
          <a
            {...heroLinkProps(data.primaryButtonUrl, "#contact")}
            className="bg-white text-blue-700 px-8 py-3 rounded-lg font-semibold hover:scale-105 transition-transform"
          >
            {data.primaryButtonText}
          </a>
        )}
        {data.secondaryButtonText && (
          <a
            {...heroLinkProps(data.secondaryButtonUrl, "#services")}
            className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white/10 transition-colors"
          >
            {data.secondaryButtonText}
          </a>
        )}
      </div>
    </div>
  </section>
  );
};

const handymanVariant = (data) => (
  <section className="bg-gradient-to-br from-amber-50 to-white py-16 md:py-24">
    <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center gap-12">
      <div className="flex-1 space-y-6">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight">{data.title}</h1>
        {data.subtitle && <p className="text-lg text-gray-600">{data.subtitle}</p>}
        {(data.badge1Text || data.badge2Text || data.badge3Text) && (
          <ul className="flex flex-wrap gap-3">
            {[data.badge1Text, data.badge2Text, data.badge3Text].filter(Boolean).map((badge, i) => (
              <li key={i} className="bg-amber-100 text-amber-800 px-4 py-1.5 rounded-full text-sm font-medium">
                {badge}
              </li>
            ))}
          </ul>
        )}
        <div className="flex flex-wrap gap-4 pt-2">
          {data.ctaText && (
            <a
              {...heroLinkProps(data.ctaUrl, "#contact")}
              className="bg-amber-500 hover:bg-amber-600 text-white px-8 py-3 rounded-lg font-semibold transition-colors"
            >
              {data.ctaText}
            </a>
          )}
          {isMeaningfulContactValue(data.phoneNumber) && (
            <a href={`tel:${data.phoneNumber}`} className="flex items-center gap-2 border-2 border-gray-300 px-6 py-3 rounded-lg text-gray-700 hover:border-amber-500 transition-colors">
              <FaPhone className="text-amber-500" /> {data.phoneNumber}
            </a>
          )}
        </div>
      </div>
      {data.imageUrl && (
        <div className="flex-1 max-w-md">
          <BlockImage
            layout="gallery"
            src={data.imageUrl}
            alt=""
            className="w-full rounded-2xl shadow-xl object-cover"
          />
        </div>
      )}
    </div>
  </section>
);

const projectManagerVariant = (data) => (
  <section className="bg-slate-800 text-white py-16">
    <div className="max-w-4xl mx-auto px-4 text-center space-y-4">
      <BlockImage
        src={data.profileImage}
        alt=""
        className="w-32 h-32 rounded-full mx-auto object-cover border-4 border-blue-500 shadow-lg"
      />
      <h1 className="text-4xl font-bold">{data.name}</h1>
      {data.title && <p className="text-xl text-blue-300">{data.title}</p>}
      {data.bio && <p className="text-slate-300 max-w-2xl mx-auto">{data.bio}</p>}
    </div>
  </section>
);

function resolveAgentPrimaryLabel(data) {
  if (data.primaryButtonText !== undefined && data.primaryButtonText !== null) {
    const t = String(data.primaryButtonText).trim();
    return t === "" ? null : t;
  }
  if (data.ctaText !== undefined && data.ctaText !== null) {
    const t = String(data.ctaText).trim();
    return t === "" ? null : t;
  }
  return "Get in touch";
}

function resolveAgentSecondaryLabel(data) {
  if (data.secondaryButtonText !== undefined && data.secondaryButtonText !== null) {
    const t = String(data.secondaryButtonText).trim();
    return t === "" ? null : t;
  }
  return "Explore work";
}

const agentVariant = (data) => {
  const title = data.title || data.practiceName || data.name || "Your custom portfolio";
  const subtitle = pickPublicCopy(data.subtitle, data.tagline, data.summary, data.bio);
  const description = pickPublicCopy(data.description, data.about);
  const imageRaw = data.imageUrl || data.profileImage || data.logoImage || "";
  const showHeroImageColumn = isSanitizeBlockImagesEnabled()
    ? Boolean(blockImageSlot(imageRaw).show)
    : imageRaw;
  const primaryText = resolveAgentPrimaryLabel(data);
  const secondaryText = resolveAgentSecondaryLabel(data);
  const primaryHref = (data.primaryButtonUrl && String(data.primaryButtonUrl).trim()) || "#contact";
  const secondaryHref =
    (data.secondaryButtonUrl && String(data.secondaryButtonUrl).trim()) || "#projects";
  const phone = isMeaningfulContactValue(data.phoneNumber || data.phone)
    ? String(data.phoneNumber || data.phone).trim()
    : "";
  const badges = [data.badge1Text, data.badge2Text, data.badge3Text]
    .map((badge) => humanizeSlugLabel(badge))
    .filter(Boolean);

  return (
    <section className="py-16 md:py-24">
      <div className="max-w-6xl mx-auto px-4">
        <div className="agent-panel rounded-[1.75rem] overflow-hidden">
          <div
            className={`grid gap-10 px-6 py-8 md:px-10 md:py-12 items-center ${
              showHeroImageColumn ? "lg:grid-cols-[1.2fr_0.8fr]" : "grid-cols-1"
            }`}
          >
            <div className="space-y-6">
              {badges.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {badges.map((badge, index) => (
                    <span
                      key={`${badge}-${index}`}
                      className="px-3 py-1 rounded-full text-xs font-semibold border border-[color:var(--agent-border)] text-[color:var(--agent-muted)] bg-white/5"
                    >
                      {badge}
                    </span>
                  ))}
                </div>
              )}
              <div className="space-y-3">
                <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-[color:var(--agent-text)]">
                  {title}
                </h1>
                {subtitle && (
                  <p className="text-lg md:text-xl text-[color:var(--agent-muted)] max-w-2xl">
                    {subtitle}
                  </p>
                )}
                {description && (
                  <p className="text-base md:text-lg text-[color:var(--agent-muted)]/90 max-w-2xl">
                    {description}
                  </p>
                )}
              </div>
              <div className="flex flex-wrap gap-4">
                {primaryText && (
                  <a
                    {...(isSanitizeHeroLinksEnabled()
                      ? heroLinkProps(data.primaryButtonUrl, "#contact")
                      : heroLinkProps(primaryHref))}
                    className="px-6 py-3 rounded-full font-semibold text-slate-950 transition-transform hover:-translate-y-0.5"
                    style={{ backgroundColor: "var(--agent-accent)" }}
                  >
                    {primaryText}
                  </a>
                )}
                {secondaryText && (
                  <a
                    {...(isSanitizeHeroLinksEnabled()
                      ? heroLinkProps(data.secondaryButtonUrl, "#projects")
                      : heroLinkProps(secondaryHref))}
                    className="px-6 py-3 rounded-full font-semibold border transition-colors text-[color:var(--agent-text)]"
                    style={{ borderColor: "var(--agent-border)" }}
                  >
                    {secondaryText}
                  </a>
                )}
                {phone && (
                  <a
                    href={`tel:${phone}`}
                    className="flex items-center gap-2 px-6 py-3 rounded-full border text-[color:var(--agent-muted)]"
                    style={{ borderColor: "var(--agent-border)" }}
                  >
                    <FaPhone style={{ color: "var(--agent-accent-strong)" }} /> {phone}
                  </a>
                )}
              </div>
            </div>
            {showHeroImageColumn && (
              <div>
                <div className="agent-panel-alt rounded-[1.5rem] p-4 md:p-6">
                  <BlockImage
                    layout="gallery"
                    src={imageRaw}
                    alt=""
                    className="w-full aspect-[4/3] rounded-[1.25rem] object-cover"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default function HeroBlock({ template, ...data }) {
  switch (template) {
    case "agent":
      return agentVariant(data);
    case "handyman":
      return handymanVariant(data);
    case "projectManager":
      return projectManagerVariant(data);
    case "healthcare":
    default:
      return healthcareVariant(data);
  }
}
