import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import UserInfoForm from "../components/UserInfoForm";

describe("UserInfoForm business validation", () => {
  it("shows phone error and focuses the phone field when blank", () => {
    const onComplete = jest.fn();
    render(
      <UserInfoForm
        isBusinessGoal
        onComplete={onComplete}
        onBack={jest.fn()}
        account={{
          firstName: "Demo",
          lastName: "Baker",
          email: "demo@example.test",
          password: "Passw0rd!",
        }}
      />
    );

    fireEvent.change(screen.getByLabelText(/business name/i), {
      target: { value: "Demo Crumb Bakery 3" },
    });
    fireEvent.change(screen.getByLabelText(/username/i), { target: { value: "demobaker" } });
    fireEvent.change(screen.getByLabelText(/location/i), { target: { value: "Austin, TX" } });

    const phone = screen.getByLabelText(/phone number/i);
    fireEvent.click(screen.getByRole("button", { name: /complete setup/i }));

    expect(screen.getByText(/phone is required/i)).toBeInTheDocument();
    expect(onComplete).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(phone);
  });
});