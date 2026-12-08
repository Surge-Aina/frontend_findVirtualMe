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
  other: "Other",
};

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