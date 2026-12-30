/** Whether a section type has content that will render on the public site (for nav filtering). */

export function isSectionVisible(section) {
  return section?.visible !== false;
}

/** First section of type in portfolio order where visible is not false. */
export function findFirstVisibleSectionByType(sections, type) {
  const sorted = [...(sections || [])].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  return sorted.find((s) => s.type === type && isSectionVisible(s));
}

function hasServiceItems(data) {
  const items = Array.isArray(data?.items) ? data.items : [];
  return items.some((item) => String(item?.title || "").trim());
}

function hasHoursContent(data) {
  return ["weekdays", "saturday", "sunday"].some((key) => String(data?.[key] || "").trim());
}

function hasListItems(data, key = "items") {
  const items = Array.isArray(data?.[key]) ? data[key] : [];
  return items.length > 0;
}

export function sectionHasRenderableContent(type, template, data = {}) {
  const sectionType = String(type || "");
  switch (sectionType) {
    case "services":
      return hasServiceItems(data);
    case "hours":
      return hasHoursContent(data);
    case "testimonials":
    case "projects":
    case "gallery":
    case "skills":
    case "faq":
    case "team":
    case "certifications":
    case "languages":
      return hasListItems(data);
    case "process":
      return hasListItems(data, "steps");
    case "videoEmbed":
      return Boolean(String(data?.embedUrl || data?.videoUrl || "").trim());
    case "hero":
    case "summary":
    case "contact":
    case "stats":
    case "seo":
      return true;
    default:
      return true;
  }
}

export function filterSectionsForPublicNav(sections, template) {
  return (sections || []).filter((section) =>
    sectionHasRenderableContent(section.type, template, section.data || {})
  );
}