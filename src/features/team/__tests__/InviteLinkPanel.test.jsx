import React from "react";
import { render, screen } from "@testing-library/react";
import InviteLinkPanel from "../InviteLinkPanel";

describe("InviteLinkPanel", () => {
  it("renders copyable invite link when present", () => {
    render(
      <InviteLinkPanel
        invite={{
          inviteLink: "http://localhost:5173/invite/accept?token=abc",
          emailSent: false,
        }}
        emailSent={false}
      />
    );
    expect(screen.getByLabelText(/invite link/i)).toHaveValue(
      "http://localhost:5173/invite/accept?token=abc"
    );
  });
});