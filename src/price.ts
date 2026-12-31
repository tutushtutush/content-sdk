// What a price is, shared by the query checks and the item reader (spec 013). Amounts are judged only by
// `typeof` and `Number.isSafeInteger`, never converted to text first, so no value a caller or the service
// sends can throw here.

/** The largest amount the service takes, in the currency's smallest unit (content-api spec 053). */
export const MAX_AMOUNT = 1_000_000_000_000;

/** Three capital letters. The SDK holds no list of currencies. */
export const CURRENCY = /^[A-Z]{3}$/;

/** A whole number of 0 to `MAX_AMOUNT`. `-0` is the number zero. */
export function isAmount(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 0 && value <= MAX_AMOUNT;
}

export function isCurrency(value: unknown): value is string {
  return typeof value === "string" && CURRENCY.test(value);
}
