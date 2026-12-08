import { isMeaningfulContactValue } from "../contactDisplay";

describe("contactDisplay", () => {
  it("rejects empty and placeholder contact values", () => {
    expect(isMeaningfulContactValue("")).toBe(false);
    expect(isMeaningfulContactValue("+1 (555) 000-0000")).toBe(false);
    expect(isMeaningfulContactValue("you@email.com")).toBe(false);
    expect(isMeaningfulContactValue("hello@example.test")).toBe(true);
  });
});