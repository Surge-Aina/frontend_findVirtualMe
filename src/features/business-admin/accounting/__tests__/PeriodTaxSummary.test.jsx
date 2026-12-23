import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PeriodTaxSummary from "../PeriodTaxSummary";
import { sharedAdminAccountingApi } from "@/shared/api/sharedAdminAccountingApi";

jest.mock("@/shared/api/sharedAdminAccountingApi", () => ({
  sharedAdminAccountingApi: {
    getPeriodSummary: jest.fn(),
    exportAccountingCsvV2: jest.fn(),
  },
}));

const periodPayload = {
  from: "2026-12-01",
  to: "2026-12-07",
  timezone: "UTC",
  currency: null,
  taxTracked: true,
  feesTracked: false,
  payoutsTracked: false,
  currencies: [
    {
      currency: "INR",
      grossSales: 59000,
      cancellations: 0,
      refunds: 0,
      netRevenue: 59000,
      taxCollected: 9000,
      received: 59000,
      transactionCount: 2,
      fees: 0,
      payouts: 0,
    },
  ],
};

describe("PeriodTaxSummary", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    sharedAdminAccountingApi.getPeriodSummary.mockResolvedValue({ data: periodPayload });
    URL.createObjectURL = jest.fn(() => "blob:mock");
    URL.revokeObjectURL = jest.fn();
  });

  it("loads and shows per-currency totals", async () => {
    render(<PeriodTaxSummary orgId="acc1" canExport={false} />);
    expect(await screen.findByText(/59000/)).toBeInTheDocument();
    expect(sharedAdminAccountingApi.getPeriodSummary).toHaveBeenCalledWith(
      "acc1",
      expect.objectContaining({ from: expect.any(String), to: expect.any(String) })
    );
  });

  it("hides the section on 404 without breaking the tree", async () => {
    sharedAdminAccountingApi.getPeriodSummary.mockRejectedValue({ response: { status: 404 } });
    const { container } = render(<PeriodTaxSummary orgId="acc1" canExport />);
    await waitFor(() => {
      expect(sharedAdminAccountingApi.getPeriodSummary).toHaveBeenCalled();
    });
    expect(container.firstChild).toBeNull();
  });

  it("hides the section on 503", async () => {
    sharedAdminAccountingApi.getPeriodSummary.mockRejectedValue({ response: { status: 503 } });
    const { container } = render(<PeriodTaxSummary orgId="acc1" canExport />);
    await waitFor(() => {
      expect(sharedAdminAccountingApi.getPeriodSummary).toHaveBeenCalled();
    });
    expect(container.firstChild).toBeNull();
  });

  it("passes compare=previous_period when enabled", async () => {
    const user = userEvent.setup();
    render(<PeriodTaxSummary orgId="acc1" canExport={false} />);
    await screen.findByText(/59000/);
    await user.click(screen.getByRole("checkbox", { name: /compare previous period/i }));
    await waitFor(() => {
      expect(sharedAdminAccountingApi.getPeriodSummary).toHaveBeenLastCalledWith(
        "acc1",
        expect.objectContaining({ compare: "previous_period" })
      );
    });
  });

  it("renders comparison deltas from previousPeriod.currencies (backend contract)", async () => {
    const user = userEvent.setup();
    const comparePayload = {
      ...periodPayload,
      currencies: [
        {
          currency: "USD",
          grossSales: 11800,
          cancellations: 0,
          refunds: 0,
          netRevenue: 11800,
          taxCollected: 1800,
          received: 0,
          transactionCount: 1,
          fees: 0,
          payouts: 0,
        },
      ],
      previousPeriod: {
        from: "2026-05-25",
        to: "2026-05-31",
        currencies: [
          {
            currency: "USD",
            grossSales: 5000,
            cancellations: 0,
            refunds: 0,
            netRevenue: 5000,
            taxCollected: 0,
            received: 0,
            transactionCount: 1,
            fees: 0,
            payouts: 0,
            delta: {
              grossSales: { current: 11800, previous: 5000, amountDelta: 6800, percentDelta: 36 },
              netRevenue: { current: 11800, previous: 5000, amountDelta: 6800, percentDelta: 36 },
            },
          },
        ],
      },
    };
    sharedAdminAccountingApi.getPeriodSummary
      .mockResolvedValueOnce({ data: periodPayload })
      .mockResolvedValue({ data: comparePayload });

    render(<PeriodTaxSummary orgId="acc1" canExport={false} />);
    await screen.findByText(/59000/);
    await user.click(screen.getByRole("checkbox", { name: /compare previous period/i }));
    expect(await screen.findByText(/Δ net revenue 6800/)).toBeInTheDocument();
    expect(screen.getByText(/11800/)).toBeInTheDocument();
  });

  it("shows truncation notice after export when header was true", async () => {
    jest.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const clickSpy = jest
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});
    const appendSpy = jest.spyOn(document.body, "appendChild");
    const removeSpy = jest.spyOn(HTMLElement.prototype, "remove");

    sharedAdminAccountingApi.exportAccountingCsvV2.mockResolvedValue({
      blob: new Blob(["x"]),
      truncated: true,
      filename: "ledger.csv",
    });

    render(<PeriodTaxSummary orgId="acc1" canExport />);
    await screen.findByText(/59000/);
    await user.click(screen.getByRole("button", { name: /export period csv/i }));
    expect(await screen.findByRole("status")).toHaveTextContent(/truncated/i);
    expect(appendSpy).toHaveBeenCalled();
    expect(removeSpy).toHaveBeenCalled();
    jest.advanceTimersByTime(1000);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:mock");
    clickSpy.mockRestore();
    appendSpy.mockRestore();
    removeSpy.mockRestore();
    jest.useRealTimers();
  });
});