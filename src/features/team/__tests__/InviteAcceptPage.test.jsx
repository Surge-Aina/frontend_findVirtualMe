import React from "react";
import { render, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import InviteAcceptPage from "../InviteAcceptPage";
import { AuthContext } from "@/shared/context/AuthContext";
import { AccountContext } from "@/shared/context/AccountContext";
import { accountsApi } from "@/shared/api/accountsApi";

const mockNavigate = jest.fn();

jest.mock("react-router-dom", () => ({
  ...jest.requireActual("react-router-dom"),
  useNavigate: () => mockNavigate,
  useSearchParams: () => [new URLSearchParams("token=test-token")],
}));

jest.mock("@/shared/api/accountsApi", () => ({
  accountsApi: {
    acceptInvite: jest.fn(),
    listMine: jest.fn(),
  },
}));

jest.mock("react-toastify", () => ({
  toast: { success: jest.fn(), error: jest.fn() },
}));

describe("InviteAcceptPage", () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    accountsApi.acceptInvite.mockReset();
    accountsApi.listMine.mockReset();
  });

  it("does not treat an invalid invite as success when the pre-accept accounts snapshot fails", async () => {
    accountsApi.listMine.mockRejectedValue(new Error("network"));
    accountsApi.acceptInvite.mockRejectedValue({
      response: { data: { error: "Invite is not valid" } },
    });

    render(
      <AuthContext.Provider
        value={{
          token: "t",
          user: { _id: "u1", email: "u@test.com" },
          loading: false,
        }}
      >
        <AccountContext.Provider value={{ refreshAccounts: jest.fn() }}>
          <MemoryRouter>
            <InviteAcceptPage />
          </MemoryRouter>
        </AccountContext.Provider>
      </AuthContext.Provider>
    );

    await waitFor(() => {
      expect(accountsApi.acceptInvite).toHaveBeenCalled();
    });
    await waitFor(() => {
      expect(mockNavigate).not.toHaveBeenCalledWith("/dashboard", { replace: true });
    });
  });
});