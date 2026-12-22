import {
  accountingErrorMessage,
  periodClosedBooksMessage,
  periodLockCloseConfirmCopy,
} from "../accountingMessages";

describe("accountingMessages", () => {
  it("includes closedThrough in closed-books copy", () => {
    expect(periodClosedBooksMessage("2026-11-30")).toContain("2026-11-30");
  });

  it("maps period_closed responses", () => {
    expect(
      accountingErrorMessage({
        response: { data: { code: "period_closed", closedThrough: "2026-11-30" } },
      })
    ).toContain("2026-11-30");
  });

  it("period close confirm mentions timezone", () => {
    expect(
      periodLockCloseConfirmCopy({ date: "2026-11-30", timezone: "America/Los_Angeles" })
    ).toMatch(/America\/Los_Angeles/);
  });
});