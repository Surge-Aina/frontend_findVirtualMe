import { buildProfileSummaryRows } from "../components/OnboardingProfileSummary";
import { labelForGoal, labelForIndustry } from "../onboardingLabels";

describe("onboardingLabels", () => {
  it("maps raw goal and industry ids to human labels", () => {
    expect(labelForGoal("grow-business")).toBe("Grow my brand/business");
    expect(labelForIndustry("tech")).toBe("Tech & Software");
    expect(labelForIndustry(null)).toBeNull();
  });

  it("includes business name in profile summary when provided", () => {
    const rows = buildProfileSummaryRows({
      goal: "grow-business",
      industry: "other",
      userInfo: { businessName: "Sam's Repair" },
    });
    expect(rows[0]).toEqual({ label: "Business", value: "Sam's Repair" });
  });

  it("omits empty fields from profile summary rows", () => {
    const rows = buildProfileSummaryRows({
      goal: "grow-business",
      industry: null,
      skills: [],
    });
    expect(rows).toEqual([{ label: "Goal", value: "Grow my brand/business" }]);
  });
});