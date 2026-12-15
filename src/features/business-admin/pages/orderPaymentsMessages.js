export function paymentErrorMessage(code) {
  switch (code) {
    case "order_cancelled":
      return "This order is cancelled.";
    case "illegal_transition":
      return "Payments cannot be changed in the current payment state.";
    case "payment_exceeds_balance":
      return "That amount is more than the balance due.";
    case "void_exceeds_refundable":
      return "This void would exceed what can be refunded.";
    case "idempotency_key_required":
      return "Please retry recording the payment.";
    case "idempotency_key_reused":
      return "This payment attempt conflicts with a previous idempotency key.";
    case "balance_not_refunded":
      return "Refund received payments before cancelling.";
    default:
      return "Could not update payments.";
  }
}