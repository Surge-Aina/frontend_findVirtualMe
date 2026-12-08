import {
  labelForExperience,
  labelForGoal,
  labelForIndustry,
} from "../onboardingLabels";

export function buildProfileSummaryRows(data) {
  const rows = [];
  const businessName = data.userInfo?.businessName || data.businessName;
  if (businessName) rows.push({ label: "Business", value: businessName });
  const goalLabel = labelForGoal(data.goal);
  if (goalLabel) rows.push({ label: "Goal", value: goalLabel });
  const industryLabel = labelForIndustry(data.industry);
  if (industryLabel) rows.push({ label: "Industry", value: industryLabel });
  const experienceLabel = labelForExperience(data.experience);
  if (experienceLabel) rows.push({ label: "Experience", value: experienceLabel });
  if (Array.isArray(data.skills) && data.skills.length > 0) {
    rows.push({ label: "Skills", value: data.skills.join(", ") });
  }
  return rows;
}

export default function OnboardingProfileSummary({ data, className = "" }) {
  const rows = buildProfileSummaryRows(data);
  if (!rows.length) return null;
  return (
    <div className={`bg-white rounded-lg p-6 border border-gray-200 text-left ${className}`}>
      <h3 className="mb-4 text-gray-900 font-semibold">Your profile summary</h3>
      <dl className="space-y-2 text-sm text-gray-600">
        {rows.map((row) => (
          <div key={row.label}>
            <dt className="inline font-medium text-gray-800">{row.label}: </dt>
            <dd className="inline">{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}