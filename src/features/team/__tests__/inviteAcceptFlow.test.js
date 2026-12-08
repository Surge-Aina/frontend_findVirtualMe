import { findNewAccountId, hasAccountMembership } from "../inviteAcceptFlow";

describe("inviteAcceptFlow", () => {
  it("detects a single new account membership", () => {
    expect(findNewAccountId(["a1"], ["a1", "a2"])).toEqual(["a2"]);
  });

  it("requires explicit account membership before treating accept as success", () => {
    expect(hasAccountMembership(["acc-1", "acc-2"], "acc-2")).toBe(true);
    expect(hasAccountMembership(["acc-1"], "acc-2")).toBe(false);
  });
});