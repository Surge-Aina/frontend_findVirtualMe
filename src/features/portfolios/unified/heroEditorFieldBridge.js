function trimValue(value) {
  if (value == null) return "";
  return String(value).trim();
}

/** Use the stored string as-is for controlled inputs; fall back only when unset. */
function editorFieldValue(raw, ...fallbacks) {
  if (raw !== undefined && raw !== null) {
    return String(raw);
  }
  for (const candidate of fallbacks) {
    const trimmed = trimValue(candidate);
    if (trimmed) return trimmed;
  }
  return "";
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
      name: editorFieldValue(
        data.name,
        data.title,
        summary.name
      ),
      title: editorFieldValue(
        data.title,
        data.name,
        summary.name
      ),
      bio: editorFieldValue(
        data.bio,
        data.description,
        data.subtitle,
        summary.bio,
        summary.summary
      ),
    };
  }
  return {
    name: editorFieldValue(data.name),
    title: editorFieldValue(data.title),
    bio: editorFieldValue(data.bio),
  };
}

export function heroEditorApplyChange(data = {}, key, value, template) {
  const next = { ...data, [key]: value };
  if (template === "agent") {
    if (key === "name") {
      const priorTitle = trimValue(data.title);
      const priorName = trimValue(data.name);
      const nameUnset = data.name === undefined || data.name === null;
      const titleLinkedToName =
        nameUnset ||
        (!priorName && !priorTitle) ||
        priorTitle === priorName;
      if (titleLinkedToName) {
        next.title = value;
      }
    }
    if (key === "bio") {
      const priorDescription = trimValue(data.description);
      const priorBio = trimValue(data.bio);
      if (!priorDescription || priorDescription === priorBio) {
        next.description = value;
      }
    }
  }
  return next;
}