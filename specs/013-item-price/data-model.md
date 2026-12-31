# Data Model: Item Price

**Price** (new, on `Item`):

| Member | Type | Rule |
|---|---|---|
| `amount_minor` | number | whole, safe integer, 0 to 1,000,000,000,000; `0` is free |
| `currency` | string | exactly three capital letters A to Z |

`Item.price`: `Price | null`. `null` means no price (or, from a service not yet on spec 053, no `price` member at all, spec clarification). The SDK holds no list of currencies and never converts, rounds or formats.

**Query** (new, all optional):

| Option | Type | Rule |
|---|---|---|
| `currency` | string | three capital letters; sent once |
| `price_min` | number | whole, 0 to 1,000,000,000,000; needs `currency` |
| `price_max` | number | as `price_min`; needs `currency`; not below `price_min` |
| `sort` | adds `"price_asc"`, `"price_desc"` | either needs `currency` |

**Errors**: no new kind. A bad option is `bad_query` with `fields: [name]` and no request; a bad item price is `contract_mismatch` for the whole page.
