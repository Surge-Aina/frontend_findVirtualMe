import { patchStatusOptions } from "../pages/orderDetailStatus.js";

describe("BusinessAdminOrderDetail status options", () => {
  it("offers draft→open transitions only from draft", () => {
    expect(patchStatusOptions("draft", false)).toEqual(["draft", "open"]);
    expect(patchStatusOptions("open", false)).toEqual(["open"]);
  });

  it("includes cancelled only when the caller may cancel", () => {
    expect(patchStatusOptions("draft", true)).toEqual(["draft", "open", "cancelled"]);
    expect(patchStatusOptions("open", true)).toEqual(["open", "cancelled"]);
  });

  it("returns no editable options for terminal statuses", () => {
    expect(patchStatusOptions("completed", true)).toEqual([]);
    expect(patchStatusOptions("cancelled", false)).toEqual([]);
  });
});