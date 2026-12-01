import { operationDirection } from "./account-utils.mjs";
import { isInvoice } from "./operations.mjs";
const cents = (value) =>
  Math.round(
    Number(
      String(value || "0")
        .replaceAll(".", "")
        .replace(",", "."),
    ) * 100,
  );
// Preview only: the API remains authoritative and validates settlement limits.
export function transactionPreview(party, event, form, paymentMode) {
  const amount = cents(form.amount);
  if (!form.operation || !Number.isSafeInteger(amount) || amount <= 0)
    return null;
  const settles =
    isInvoice(form.operation) ||
    ["salary", "staff_credit"].includes(form.operation);
  const paid =
    settles && form.immediate
      ? paymentMode === "full"
        ? amount
        : cents(form.settled)
      : 0;
  if (
    !Number.isSafeInteger(paid) ||
    paid < 0 ||
    (paid > amount &&
      !["sale", "purchase_invoice", "purchase_no_invoice"].includes(
        form.operation,
      ))
  )
    return null;
  if (form.planEnabled) {
    const count = Number(form.partyInstallments) || 1;
    const first = form.partyFirstDate || form.date;
    const today =
      form.today ||
      new Intl.DateTimeFormat("en-CA", {
        timeZone: "Europe/Istanbul",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).format(new Date());
    let included = 0;
    for (let i = 0; i < count; i++) {
      const [y, m, d] = first.split("-").map(Number),
        month = new Date(Date.UTC(y, m - 1 + i, 1));
      const last = new Date(
        Date.UTC(month.getUTCFullYear(), month.getUTCMonth() + 1, 0),
      ).getUTCDate();
      const date = new Date(
        Date.UTC(
          month.getUTCFullYear(),
          month.getUTCMonth(),
          Math.min(d, last),
        ),
      )
        .toISOString()
        .slice(0, 10);
      if (date <= today)
        included += Math.floor(amount / count) + (i < amount % count ? 1 : 0);
    }
    const direction = operationDirection(form.operation, true, form.direction);
    const original = event.plan_effect ?? event.party_effect ?? 0;
    const paidNow =
      Boolean(form.cardId) ||
      (Boolean(form.paymentPaid) &&
        Number(form.paymentInstallments) === 1 &&
        (form.paymentFirstDate || form.date) <= today);
    const settlement = settles && paidNow ? paid : 0;
    const delta =
      direction * (included - settlement) - (event.id ? Number(original) : 0);
    return { delta: delta || 0, balance: Number(party.balance_cents) + delta };
  }
  const next = form.scheduled
    ? 0
    : operationDirection(form.operation, true, form.direction) *
      (amount - paid);
  const old =
    event.id && !event.cancelled && !event.scheduled
      ? (Number(event.party_effect) || 0) -
        operationDirection(event.operation, true, event.direction) *
          (Number(event.excess_payment_cents) || 0)
      : 0;
  const delta = next - old;
  return { delta: delta || 0, balance: Number(party.balance_cents) + delta };
}
