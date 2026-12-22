import { orderErrorMessage } from "../ordersMessages";

describe("ordersMessages", () => {
  it("maps period_closed and balance_not_refunded", () => {
    expect(
      orderErrorMessage({ response: { data: { code: "period_closed", closedThrough: "2026-01-31" } } })
    ).toMatch(/closed through 2026-01-31/i);
    expect(
      orderErrorMessage({ response: { data: { code: "balance_not_refunded" } } })
    ).toMatch(/refund received payments/i);
  });
});