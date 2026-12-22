import { patchStatusOptions } from "../pages/orderDetailStatus.js";
import {
  canCancelOrdersWithPermission,
  canCreateOrders,
  canUpdateOrders,
  isOrderCancellable,
} from "../orders/orderPermissions.js";

describe("BusinessAdminOrderDetail status options", () => {
  it("offers draft→open transitions only from draft", () => {
    expect(patchStatusOptions("draft")).toEqual(["draft", "open"]);
    expect(patchStatusOptions("open")).toEqual(["open"]);
  });

  it("returns no editable options for terminal statuses", () => {
    expect(patchStatusOptions("completed")).toEqual([]);
    expect(patchStatusOptions("cancelled")).toEqual([]);
  });
});

describe("order permissions helpers", () => {
  const adminPerms = [
    "orders:read",
    "orders:create",
    "orders:update",
    "orders:cancel",
  ];
  const editorPerms = ["orders:read", "orders:create", "orders:update"];
  const viewerPerms = ["orders:read"];

  it("gates create, cancel, and notes update", () => {
    expect(canCreateOrders(adminPerms)).toBe(true);
    expect(canCreateOrders(editorPerms)).toBe(true);
    expect(canCreateOrders(viewerPerms)).toBe(false);
    expect(canCancelOrdersWithPermission(adminPerms)).toBe(true);
    expect(canCancelOrdersWithPermission(editorPerms)).toBe(false);
    expect(canUpdateOrders(editorPerms)).toBe(true);
    expect(canUpdateOrders(viewerPerms)).toBe(false);
  });

  it("knows cancellable statuses", () => {
    expect(isOrderCancellable("open")).toBe(true);
    expect(isOrderCancellable("completed")).toBe(false);
  });
});