import { paymentErrorMessage } from "../orderPaymentsMessages";
import { canVoidOrderPayments, canRecordOrderPayments } from "../orderDetailStatus";

describe("order payments helpers", () => {
  it("maps payment problem codes to plain language", () => {
    expect(paymentErrorMessage("payment_exceeds_balance")).toMatch(/balance/i);
    expect(paymentErrorMessage("void_exceeds_refundable")).toMatch(/refund/i);
  });

  it("gates void to account_admin only and record to editors", () => {
    expect(canVoidOrderPayments({ role: "account_admin" })).toBe(true);
    expect(canVoidOrderPayments({ role: "editor" })).toBe(false);
    expect(canRecordOrderPayments({ role: "editor" }, {})).toBe(true);
  });
});