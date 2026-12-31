# Contract changes: price

What changes in the public contract of `fetchPage` and in the page it returns, against 0.11.0. Reads content-api `specs/053-item-price/contracts/price-api.md`. Everything not named here is as before.

## Query

| Option | Sent as | Rule |
|---|---|---|
| `currency` | `currency=ETB` | three capital letters; anything else, an empty text included, is `bad_query` naming `currency` |
| `price_min` | `price_min=100000` | whole number 0 to 1,000,000,000,000; else `bad_query` naming `price_min`; without `currency` also `bad_query` naming `price_min` |
| `price_max` | `price_max=500000` | as `price_min`, naming `price_max` |
| both bounds | | `price_min` above `price_max` is `bad_query` naming `price_min` |
| `sort` | `sort=price_asc`, `sort=price_desc` | needs `currency`, else `bad_query` naming `currency`; other words as before |

Every refusal sends no request. The address puts the new words after `q` and before `sort`; a call that gives none of them is byte-identical to 0.11.0. The three names are reserved in the service from its spec 053; a cursor belongs to the sort, the currency and the range that made it, so the caller passes the same ones with it (the SDK keeps none).

## Page

Each item gains `price`: `{ amount_minor, currency }` or `null`. A missing `price` member reads as `null`. A `price` that is neither is `contract_mismatch` for the whole page (a member besides the two is ignored, research R5).

## Against an older service

The three query words are ignored (unfiltered items), a price sort word is `422` naming `sort`, and items have no `price` (read as `null`).

## Compatibility

Additive: minor version 0.12.0. The module and the script tag send the same addresses.
