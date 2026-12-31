# Quickstart: Item Price

Prerequisites: Node 22, `npm ci` in this repository.

Checks, in order (see [the contract](contracts/query-delta.md)):

```sh
npm run typecheck
npm run lint
npm test
npm run build
```

Expected: all pass; the request tests show one `currency`, `price_min` and `price_max` sent as given and the price sorts sent with a `currency`.

Refusals (no request, nothing thrown): a lower-case or empty `currency`; a bound that is a fraction, negative, above 1,000,000,000,000 or text; a bound without `currency`; `price_min` above `price_max`; a price sort without `currency`.

Page: an item with `price` of `{ amount_minor: 150000, currency: "ETB" }`, `{ amount_minor: 0, ... }` (free) and `null` reads as sent; an item with no `price` member reads as `null`; a text amount, a fraction, a negative or a lower-case currency refuses the page as `contract_mismatch`.

Old address unchanged: a call with none of the new options sends the 0.11.0 address.

Not run here: a live read (the hosted service has no spec 053 yet).
