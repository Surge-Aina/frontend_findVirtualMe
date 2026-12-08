import React from "react";
import { render, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import InviteAcceptPage from "../InviteAcceptPage";
import { AuthContext } from "@/shared/context/AuthContext";
import { AccountContext } from "@/shared/context/AccountContext";
import { accountsApi } from "@/shared/api/accountsApi";

const mockNavigate = jest.fn();
const mockToastSuccess = jest.fn();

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
  toast: { success: (...args) => mockToastSuccess(...args), error: jest.fn() },
}));

describe("InviteAcceptPage", () => {
  beforeEach(() => {
    mockNavigate.mockClear();
    mockToastSuccess.mockClear();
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

  it("toast uses resolved workspace label after accept", async () => {
    accountsApi.listMine
      .mockResolvedValueOnce({ data: { accounts: [{ id: "acc-1" }] } })
      .mockResolvedValueOnce({
        data: {
          accounts: [{ id: "acc-1", name: "Workspace", role: "account_admin" }],
        },
      })
      .mockResolvedValueOnce({
        data: {
          accounts: [{ id: "acc-1", name: "Workspace", role: "account_admin" }],
        },
      });
    accountsApi.acceptInvite.mockResolvedValue({
      data: { accountId: "acc-1", accountName: "Workspace" },
    });

    render(
      <AuthContext.Provider
        value={{
          token: "t",
          user: { _id: "u1", email: "u@test.com", businessName: "Harbor Studio" },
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
      expect(mockToastSuccess).toHaveBeenCalledWith("You joined Harbor Studio");
    });
  });

  it("uses API account name when workspace label lookup fails after accept", async () => {
    accountsApi.listMine
      .mockResolvedValueOnce({ data: { accounts: [{ id: "acc-1" }] } })
      .mockResolvedValueOnce({ data: { accounts: [{ id: "acc-1", name: "Harbor Studio" }] } })
      .mockRejectedValueOnce(new Error("network"));
    accountsApi.acceptInvite.mockResolvedValue({
      data: { accountId: "acc-1", accountName: "Harbor Studio" },
    });

    render(
      <AuthContext.Provider
        value={{
          token: "t",
          user: { _id: "u1", email: "u@test.com", businessName: "Other Biz" },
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
      expect(mockToastSuccess).toHaveBeenCalledWith("You joined Harbor Studio");
    });
  });
});