function trimValue(value) {
  if (value == null) return "";
  return String(value).trim();
}

export function summarySectionData(portfolioSections) {
  const section = (portfolioSections || []).find((entry) => entry?.type === "summary");
  return section?.data && typeof section.data === "object" ? section.data : {};
}

/** Values shown in hero Name / Title / Bio fields (agent drafts store copy on title/description). */
export function heroEditorDisplayFields(data = {}, template, portfolioSections = []) {
  const summary = summarySectionData(portfolioSections);
  if (template === "agent") {
    return {
      name:
        trimValue(data.name) ||
        trimValue(summary.name) ||
        trimValue(data.title) ||
        "",
      title:
        trimValue(data.title) ||
        trimValue(data.name) ||
        trimValue(summary.name) ||
        "",
      bio:
        trimValue(data.bio) ||
        trimValue(data.description) ||
        trimValue(data.subtitle) ||
        trimValue(summary.bio) ||
        trimValue(summary.summary) ||
        "",
    };
  }
  return {
    name: trimValue(data.name),
    title: trimValue(data.title),
    bio: trimValue(data.bio),
  };
}

export function heroEditorApplyChange(data = {}, key, value, template) {
  const next = { ...data, [key]: value };
  if (template === "agent") {
    if (key === "name") {
      next.title = value;
    }
    if (key === "bio") {
      next.description = value;
    }
  }
  return next;
}