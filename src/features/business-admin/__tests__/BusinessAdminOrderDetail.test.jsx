import { patchStatusOptions } from "../pages/orderDetailStatus.js";

describe("BusinessAdminOrderDetail status options", () => {
  it("offers draft and open for non-terminal orders", () => {
    expect(patchStatusOptions("draft", false)).toEqual(["draft", "open"]);
    expect(patchStatusOptions("open", false)).toEqual(["draft", "open"]);
  });

  it("includes cancelled only when the caller may cancel", () => {
    expect(patchStatusOptions("open", true)).toEqual(["draft", "open", "cancelled"]);
  });

  it("locks terminal statuses", () => {
    expect(patchStatusOptions("completed", true)).toEqual(["completed"]);
    expect(patchStatusOptions("cancelled", false)).toEqual(["cancelled"]);
  });
});