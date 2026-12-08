const PROMPT_LEAK_RE =
  /(prompt-shaped|built from the prompt|inspired by:|aligned with the prompt|highlighted by the prompt|representative example aligned)/i;

const GOAL_SLUGS = new Set(["grow-business", "find-job", "showcase-work", "attract-clients"]);

const INDUSTRY_LABELS = {
  tech: "Tech & Software",
  design: "Design & Creative",
  marketing: "Marketing & Communications",
  finance: "Finance",
  education: "Education",
  "food-bakery": "Food & Bakery",
  "restaurant-cafe": "Restaurant & Cafe",
  "beauty-wellness": "Beauty & Wellness",
  "health-fitness": "Health & Fitness",
  "home-services": "Home Services",
  retail: "Retail",
  other: "",
};

const GENERIC_SERVICE_TITLES = new Set(["core service", "strategy support"]);

const GENERIC_SERVICE_INTRO =
  "Choose the mix of offers, specialties, or deliverables that best describes this custom portfolio.";

export function isPromptLeakText(text) {
  const v = String(text || "").trim();
  if (!v) return false;
  if (PROMPT_LEAK_RE.test(v)) return true;
  if (GOAL_SLUGS.has(v.toLowerCase())) return true;
  return false;
}

export function humanizeSlugLabel(text) {
  const v = String(text || "").trim();
  if (!v || isPromptLeakText(v)) return "";
  if (GOAL_SLUGS.has(v.toLowerCase())) return "";
  const industryLabel = INDUSTRY_LABELS[v.toLowerCase()];
  if (industryLabel !== undefined) return industryLabel;
  if (/^[a-z0-9]+(-[a-z0-9]+)+$/.test(v)) {
    return v
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join("-");
  }
  return v;
}

export function pickPublicCopy(...candidates) {
  for (const raw of candidates) {
    const v = String(raw || "").trim();
    if (v && !isPromptLeakText(v)) return v;
  }
  return "";
}

export function isGenericServiceItem(service) {
  const title = String(service?.title || "").trim().toLowerCase();
  if (GENERIC_SERVICE_TITLES.has(title)) return true;
  const desc = String(service?.description || "");
  if (/highlighted by the prompt/i.test(desc)) return true;
  return false;
}

export function isGenericServicesIntro(text) {
  const v = String(text || "").trim();
  if (!v) return false;
  if (isPromptLeakText(v)) return true;
  return v === GENERIC_SERVICE_INTRO;
}