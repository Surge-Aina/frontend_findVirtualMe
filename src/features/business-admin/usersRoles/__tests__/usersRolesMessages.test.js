import {
  formatAuditAction,
  formatRoleChange,
  inviteDeliveryHint,
  usersRolesErrorMessage,
  validateInviteContact,
} from "../usersRolesMessages";

describe("usersRolesMessages", () => {
  it("formats role changes without a dangling arrow", () => {
    expect(formatRoleChange(null, "viewer")).toBe("Viewer");
    expect(formatRoleChange("editor", "viewer")).toBe("Editor → Viewer");
  });

  it("labels audit actions for display", () => {
    expect(formatAuditAction("member.role_changed")).toBe("Member role changed");
    expect(formatAuditAction("custom.event")).toBe("custom event");
  });

  it("describes link-only pending invites", () => {
    expect(
      inviteDeliveryHint({ channel: "email", status: "pending", delivery: "link" })
    ).toMatch(/share link manually/i);
  });

  it("maps last_admin to friendly copy", () => {
    expect(
      usersRolesErrorMessage({ response: { data: { code: "last_admin" } } })
    ).toMatch(/last admin/i);
  });

  it("validates E.164 phone invites", () => {
    expect(validateInviteContact({ channel: "phone", phone: "bad" })).toMatch(/E\.164/);
    expect(validateInviteContact({ channel: "phone", phone: "+15551234567" })).toBeNull();
  });
});