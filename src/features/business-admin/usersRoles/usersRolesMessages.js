import { labelForAccountRole } from "../accountRoleLabels";

const AUDIT_LABELS = {
  "member.invited": "Member invited",
  "member.role_changed": "Member role changed",
  "member.removed": "Member removed",
  "invite.role_changed": "Invite role changed",
  "invite.link_regenerated": "Invite link regenerated",
  "invite.revoked": "Invite revoked",
};

export function formatAuditAction(action) {
  if (!action) return "Activity";
  return AUDIT_LABELS[action] || action.replace(/\./g, " ");
}

export function inviteStatusLabel(invite) {
  const status = invite?.status === "invited" ? "pending" : invite?.status || "pending";
  if (status === "pending") return "Pending";
  return String(status).replace(/_/g, " ");
}

export function inviteChannelLabel(channel) {
  switch (channel) {
    case "email":
      return "Email invite";
    case "phone":
      return "Phone invite";
    case "link":
      return "Link-only invite";
    default:
      return "Invite";
  }
}

/** Human-readable delivery hint (legacy workspace rows still show as pending link invites). */
export function inviteDeliveryHint(invite) {
  const channel = inviteChannelLabel(invite?.channel);
  const status = inviteStatusLabel(invite);
  if (invite?.delivery === "link") {
    return `${channel} · ${status} · share link manually (nothing is emailed or texted)`;
  }
  return `${channel} · ${status}`;
}

export function memberDisplayName(member) {
  return member?.name || member?.emailMasked || member?.email || "Member";
}

export function memberContactLine(member) {
  if (member?.email) return member.email;
  if (member?.emailMasked) return member.emailMasked;
  if (member?.phone) return member.phone;
  if (member?.phoneMasked) return member.phoneMasked;
  return "";
}

export function inviteContactLine(invite) {
  if (invite?.email) return invite.email;
  if (invite?.emailMasked) return invite.emailMasked;
  if (invite?.phone) return invite.phone;
  if (invite?.phoneMasked) return invite.phoneMasked;
  if (invite?.channel === "link") return "Anyone with the link";
  return "";
}

export function usersRolesErrorMessage(error, fallback = "Something went wrong") {
  const data = error?.response?.data;
  const code = data?.code;
  if (code === "last_admin") {
    return "You can't change or remove the last admin for this workspace.";
  }
  if (code === "already_invited") {
    return "An invite is already pending for that contact.";
  }
  if (code === "already_member") {
    return "That person is already an active member.";
  }
  if (code === "role_not_assignable") {
    return "That role can't be assigned here.";
  }
  return data?.detail || data?.error || data?.title || fallback;
}

export function formatRoleChange(fromRole, toRole) {
  const from = fromRole ? labelForAccountRole(fromRole) : null;
  const to = toRole ? labelForAccountRole(toRole) : null;
  if (from && to) return `${from} → ${to}`;
  if (to) return to;
  if (from) return from;
  return "—";
}

export const E164_PHONE_PATTERN = /^\+[1-9]\d{1,14}$/;

export function validateInviteContact({ channel, email, phone }) {
  if (channel === "email") {
    const trimmed = String(email || "").trim();
    if (!trimmed) return "Enter an email address.";
    if (!trimmed.includes("@")) return "Enter a valid email address.";
    return null;
  }
  if (channel === "phone") {
    const trimmed = String(phone || "").trim();
    if (!trimmed) return "Enter a phone number in E.164 format (e.g. +15551234567).";
    if (!E164_PHONE_PATTERN.test(trimmed)) {
      return "Phone must be in E.164 format (e.g. +15551234567).";
    }
    return null;
  }
  return null;
}