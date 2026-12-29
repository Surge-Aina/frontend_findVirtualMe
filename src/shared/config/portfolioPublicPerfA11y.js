/** When VITE_PORTFOLIO_PUBLIC_PERF_A11Y_ENABLED is exactly "true", public portfolio view gets perf/a11y enhancements. */
export function isPortfolioPublicPerfA11yEnabled(env = import.meta.env) {
  return String(env?.VITE_PORTFOLIO_PUBLIC_PERF_A11Y_ENABLED || "") === "true";
}

const SEO_META_NAMES = ["description", "keywords"];

/**
 * @returns {() => void} restores previous document title and meta tags
 */
export function applyPortfolioSeoMetadata(data, { fallbackTitle } = {}) {
  const previousTitle = document.title;
  const touched = SEO_META_NAMES.map((name) => {
    const el = document.querySelector(`meta[name="${name}"]`);
    return { name, el, content: el?.getAttribute("content") ?? null, created: false };
  });

  const nextTitle = data?.siteTitle || fallbackTitle;
  if (nextTitle) {
    document.title = nextTitle;
  }

  if (data) {
    for (const name of SEO_META_NAMES) {
      const content = data[name === "description" ? "metaDescription" : name];
      if (!content) continue;
      let record = touched.find((entry) => entry.name === name);
      let el = record?.el ?? document.querySelector(`meta[name="${name}"]`);
      if (!el) {
        el = document.createElement("meta");
        el.setAttribute("name", name);
        document.head.appendChild(el);
        if (record) {
          record.el = el;
          record.created = true;
        } else {
          touched.push({ name, el, content: null, created: true });
        }
      }
      el.setAttribute("content", content);
    }
  }

  return () => {
    document.title = previousTitle;
    for (const { el, content, created } of touched) {
      if (!el) continue;
      if (created) {
        el.remove();
        continue;
      }
      if (content == null) {
        el.removeAttribute("content");
      } else {
        el.setAttribute("content", content);
      }
    }
  };
}

/** DOM id for a section wrapper; keeps first-of-type hash targets when types repeat. */
export function portfolioPublicSectionDomId(section, seenTypes, enabled) {
  const perfOn = enabled ?? isPortfolioPublicPerfA11yEnabled();
  if (!perfOn) {
    return section.type;
  }
  const type = section.type;
  if (!seenTypes.has(type)) {
    seenTypes.add(type);
    return type;
  }
  if (section._id) return `section-${section._id}`;
  return `section-${section.order}-${type}`;
}

export function publicLazyImageAttrs(env) {
  if (!isPortfolioPublicPerfA11yEnabled(env)) return {};
  return { loading: "lazy", decoding: "async" };
}