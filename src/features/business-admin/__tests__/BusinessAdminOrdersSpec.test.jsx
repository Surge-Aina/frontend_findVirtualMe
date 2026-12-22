import React from "react";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import BusinessAdminOrders from "../pages/BusinessAdminOrders";
import BusinessAdminOrderDetail from "../pages/BusinessAdminOrderDetail";
import CreateOrderForm from "../orders/CreateOrderForm";
import { AccountContext } from "@/shared/context/AccountContext";
import { AuthContext } from "@/shared/context/AuthContext";

jest.mock("@/shared/config/sharedAdminOrders", () => ({
  isSharedAdminOrdersModuleEnabled: jest.fn(),
}));
jest.mock("@/shared/config/accountTeams", () => ({
  isAccountTeamsEnabled: jest.fn(() => true),
}));
jest.mock("@/shared/api/sharedAdminOrdersApi", () => ({
  sharedAdminOrdersApi: {
    list: jest.fn(),
    search: jest.fn(),
    create: jest.fn(),
    get: jest.fn(),
    cancel: jest.fn(),
    listNotes: jest.fn(),
    createNote: jest.fn(),
    updateStatus: jest.fn(),
    listPayments: jest.fn(),
  },
}));
jest.mock("@/shared/api/sharedAdminUsersRolesApi", () => ({
  sharedAdminUsersRolesApi: {
    getMyPermissions: jest.fn(),
  },
}));
jest.mock("@/shared/api/sharedAdminCustomersApi", () => ({
  sharedAdminCustomersApi: {
    list: jest.fn(() =>
      Promise.resolve({
        data: {
          items: [
            {
              id: "cust1",
              firstName: "Pat",
              lastName: "Example",
              email: "pat@example.test",
            },
          ],
        },
      })
    ),
  },
}));

const { isSharedAdminOrdersModuleEnabled } = require("@/shared/config/sharedAdminOrders");
const { sharedAdminOrdersApi } = require("@/shared/api/sharedAdminOrdersApi");
const { sharedAdminUsersRolesApi } = require("@/shared/api/sharedAdminUsersRolesApi");

const ADMIN_PERMS = {
  permissions: ["orders:read", "orders:create", "orders:update", "orders:cancel"],
};
const EDITOR_PERMS = { permissions: ["orders:read", "orders:create", "orders:update"] };
const VIEWER_PERMS = { permissions: ["orders:read"] };

const accountValue = {
  activeAccountId: "acc1",
  activeAccount: { id: "acc1", role: "account_admin" },
};

const authValue = { user: { id: "user1", role: "customer" } };

const sampleOrder = {
  id: "ord1",
  orderNumber: "ORD-1001",
  status: "open",
  currency: "USD",
  lineItems: [{ name: "Consult", quantity: 1, lineTotalCents: 5000, unitPriceCents: 5000 }],
  subtotalCents: 5000,
  taxCents: 0,
  totalCents: 5000,
  paidTotal: 0,
  notes: [],
};

function renderOrders() {
  return render(
    <AuthContext.Provider value={authValue}>
      <AccountContext.Provider value={accountValue}>
        <MemoryRouter initialEntries={["/admin/business/orders"]}>
          <BusinessAdminOrders />
        </MemoryRouter>
      </AccountContext.Provider>
    </AuthContext.Provider>
  );
}

function renderDetail() {
  return render(
    <AuthContext.Provider value={authValue}>
      <AccountContext.Provider value={accountValue}>
        <MemoryRouter initialEntries={["/admin/business/orders/ord1"]}>
          <Routes>
            <Route path="/admin/business/orders/:orderId" element={<BusinessAdminOrderDetail />} />
          </Routes>
        </MemoryRouter>
      </AccountContext.Provider>
    </AuthContext.Provider>
  );
}

describe("BusinessAdmin orders spec UI", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    isSharedAdminOrdersModuleEnabled.mockReturnValue(true);
    sharedAdminUsersRolesApi.getMyPermissions.mockResolvedValue({ data: ADMIN_PERMS });
    sharedAdminOrdersApi.list.mockResolvedValue({ data: { items: [sampleOrder] } });
    sharedAdminOrdersApi.get.mockResolvedValue({ data: sampleOrder });
    sharedAdminOrdersApi.listPayments.mockResolvedValue({ data: { items: [] } });
    sharedAdminOrdersApi.listNotes.mockResolvedValue({
      data: {
        items: [
          {
            id: "n1",
            body: "Called client",
            createdAt: "2026-02-01T12:00:00.000Z",
            createdBy: "user1",
          },
        ],
        nextCursor: null,
      },
    });
  });

  it("renders nothing when orders module flag is off", () => {
    isSharedAdminOrdersModuleEnabled.mockReturnValue(false);
    const { container } = renderOrders();
    expect(container).toBeEmptyDOMElement();
  });

  it("submits create order with Idempotency-Key header", async () => {
    const user = userEvent.setup();
    sharedAdminOrdersApi.create.mockResolvedValue({
      data: { ...sampleOrder, id: "ord2", status: "draft" },
    });
    render(
      <MemoryRouter>
        <CreateOrderForm orgId="acc1" onClose={() => {}} />
      </MemoryRouter>
    );
    await waitFor(() => expect(screen.getByTestId("create-order-submit")).toBeInTheDocument());
    const form = screen.getByRole("form", { name: "Create order" });
    await user.type(within(form).getByLabelText(/^Title$/i), "Widget");
    await user.clear(within(form).getByLabelText(/^Qty$/i));
    await user.type(within(form).getByLabelText(/^Qty$/i), "2");
    await user.type(within(form).getByLabelText(/^Unit price$/i), "10.00");
    await user.click(screen.getByTestId("create-order-submit"));
    await waitFor(() => expect(sharedAdminOrdersApi.create).toHaveBeenCalled());
    const [, body, opts] = sharedAdminOrdersApi.create.mock.calls[0];
    expect(body.items[0]).toMatchObject({ title: "Widget", quantity: 2, unitPrice: 1000 });
    expect(opts.idempotencyKey).toEqual(expect.any(String));
  });

  it("shows create order control when user has orders:create", async () => {
    renderOrders();
    await waitFor(() => expect(screen.getByRole("button", { name: "Create order" })).toBeInTheDocument());
  });

  it("hides create for viewer permissions", async () => {
    sharedAdminUsersRolesApi.getMyPermissions.mockResolvedValue({ data: VIEWER_PERMS });
    renderOrders();
    await waitFor(() => expect(screen.getByText("ORD-1001")).toBeInTheDocument());
    expect(screen.queryByRole("button", { name: "Create order" })).not.toBeInTheDocument();
  });

  it("cancels order for admin and shows notes when period closed is not blocking UI", async () => {
    const user = userEvent.setup();
    renderDetail();
    await waitFor(() => expect(screen.getByRole("button", { name: "Cancel order" })).toBeInTheDocument());
    await waitFor(() => expect(screen.getByText("Called client")).toBeInTheDocument());
    sharedAdminOrdersApi.cancel.mockResolvedValue({
      data: { ...sampleOrder, status: "cancelled" },
    });
    await user.click(screen.getByRole("button", { name: "Cancel order" }));
    const dialog = screen.getByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Cancel order" }));
    await waitFor(() => expect(sharedAdminOrdersApi.cancel).toHaveBeenCalled());
    expect(
      screen.getByText(/Notes stay available even when books are closed/)
    ).toBeInTheDocument();
  });

  it("hides cancel for editor without orders:cancel", async () => {
    sharedAdminUsersRolesApi.getMyPermissions.mockResolvedValue({ data: EDITOR_PERMS });
    renderDetail();
    await waitFor(() => expect(screen.getByText(/Order ORD-1001/)).toBeInTheDocument());
    expect(screen.queryByRole("button", { name: "Cancel order" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add note" })).toBeInTheDocument();
  });

  it("adds an order note via POST notes", async () => {
    const user = userEvent.setup();
    sharedAdminOrdersApi.createNote.mockResolvedValue({
      data: {
        id: "n2",
        body: "Follow up",
        createdAt: "2026-02-02T12:00:00.000Z",
        createdBy: "user1",
      },
    });
    renderDetail();
    await waitFor(() => expect(screen.getByPlaceholderText(/internal note/i)).toBeInTheDocument());
    await user.type(screen.getByPlaceholderText(/internal note/i), "Follow up");
    await user.click(screen.getByRole("button", { name: "Add note" }));
    await waitFor(() =>
      expect(sharedAdminOrdersApi.createNote).toHaveBeenCalledWith("acc1", "ord1", {
        body: "Follow up",
      })
    );
  });
});