import {
  humanizeSlugLabel,
  isPromptLeakText,
  isGenericServiceItem,
  pickPublicCopy,
} from "../generatedCopy";

describe("generatedCopy", () => {
  it("detects prompt leaks and goal slugs", () => {
    expect(isPromptLeakText("grow-business")).toBe(true);
    expect(isPromptLeakText('Inspired by: "Bakery website"')).toBe(true);
    expect(isPromptLeakText("Friendly neighborhood bakery")).toBe(false);
  });

  it("humanizeSlugLabel hides raw industry slug other", () => {
    const { humanizeSlugLabel } = require("../generatedCopy");
    expect(humanizeSlugLabel("other")).toBe("");
    expect(humanizeSlugLabel("food-bakery")).toBe("Food & Bakery");
  });

  it("picks first non-leak candidate", () => {
    expect(pickPublicCopy("grow-business", "Welcome to our shop")).toBe("Welcome to our shop");
  });

  it("keeps hyphens in slug labels", () => {
    expect(humanizeSlugLabel("e-commerce")).toBe("E-Commerce");
  });

  it("flags generic fallback services", () => {
    expect(isGenericServiceItem({ title: "Core service" })).toBe(true);
    expect(isGenericServiceItem({ title: "Fresh baked goods" })).toBe(false);
  });
});