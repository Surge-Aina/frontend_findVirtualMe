export const GOAL_LABELS = {
  "find-job": "Find a job",
  "grow-business": "Grow my brand/business",
  "showcase-work": "Showcase my work",
  "attract-clients": "Attract freelance clients",
};

export const INDUSTRY_LABELS = {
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
  other: "Other",
};

export const LOCAL_BUSINESS_INDUSTRY_IDS = [
  "food-bakery",
  "restaurant-cafe",
  "beauty-wellness",
  "health-fitness",
  "home-services",
  "retail",
];

export const EXPERIENCE_LABELS = {
  entry: "Entry level",
  mid: "Mid level",
  senior: "Senior",
  lead: "Lead / principal",
};

export function labelForGoal(id) {
  return GOAL_LABELS[id] || null;
}

export function labelForIndustry(id) {
  return INDUSTRY_LABELS[id] || null;
}

export function labelForExperience(id) {
  return EXPERIENCE_LABELS[id] || null;
}