# Feature Specification: Item Price

**Feature Branch**: `013-item-price`

**Created**: 2026-12-31

**Status**: Draft

**Input**: owner, 2026-12-31: take content-api's item price (spec 053) into the SDK so a platform can filter and sort a page by price and read each item's price. Version 0.12.0, additive. Bad values stay `bad_query` naming the field with no request, nothing thrown (specs 011, 012).

**Builds on**: [012-tag-groups-five](../012-tag-groups-five/spec.md) and [011-fetchpage-tag-groups](../011-fetchpage-tag-groups/spec.md) for the way a query is checked. **Contract read from** (read only): content-api `specs/053-item-price/contracts/price-api.md` (merged 2026-12-31, commit fc94a8a, **not deployed yet**).

**Why**: Listings' test users asked for a price on posts. The exact price lives in the content service, so a platform can only filter, sort and show it if the SDK sends the new query words and reads the new item member.

## Clarifications

### Session 2026-12-31

- Q: Should an item with no `price` member read as `null`, or refuse the page as `contract_mismatch`? → A: It reads as `null` (owner: yes to the recommendation), so the new SDK works against a service not yet on content-api spec 053.

- Q: A `price` with a member besides `amount_minor` and `currency`: refuse the page, or ignore the extra? → A: Ignore it (owner, 2026-12-31): only the two known members are copied, so a later member such as a price kind does not break pages on this version.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A page narrows to a price range (Priority: P1)

A platform developer asks for items priced in one currency, optionally between two amounts, and receives only those items.

**Why this priority**: filtering is what the users asked for, and it is what needs the new query words.

**Independent Test**: with a fake service, call `fetchPage` with a currency alone, a currency and a minimum, a maximum, and both; see each word sent once, in the address, and nothing else changed.

**Acceptance Scenarios**:

1. **Given** `currency` of three capital letters, **When** the call is made, **Then** `currency` is sent once.
2. **Given** `currency` with `price_min`, `price_max` or both (whole numbers of 0 to 1,000,000,000,000), **When** the call is made, **Then** each is sent once as given.
3. **Given** `price_min` or `price_max` without `currency`, **When** the call is made, **Then** the result is `bad_query` naming the bound and nothing is sent.
4. **Given** `price_min` above `price_max`, **When** the call is made, **Then** the result is `bad_query` naming `price_min` and nothing is sent.
5. **Given** none of the three, **When** the call is made, **Then** the address is the one 0.11.0 sends.

---

### User Story 2 - A page is ordered by price (Priority: P1)

A platform developer asks for the cheapest first or the dearest first within one currency.

**Why this priority**: sorting is the second thing users asked for.

**Independent Test**: call `fetchPage` with `sort` `price_asc` and with `price_desc`, with and without `currency`.

**Acceptance Scenarios**:

1. **Given** `sort` `price_asc` or `price_desc` and a `currency`, **When** the call is made, **Then** `sort` and `currency` are sent.
2. **Given** either price sort without `currency`, **When** the call is made, **Then** the result is `bad_query` naming `currency` and nothing is sent.
3. **Given** any other sort word, **When** the call is made, **Then** the result is `bad_query` naming `sort` as before.

---

### User Story 3 - An item shows its price (Priority: P1)

A platform developer reads each item's price from the page and shows it.

**Why this priority**: without it a filter and a sort have nothing to show.

**Independent Test**: parse pages whose items have a price, a price of 0, a null price, and a malformed price.

**Acceptance Scenarios**:

1. **Given** an item with `price` of `{ amount_minor, currency }`, **When** the page is read, **Then** the item carries both, with `amount_minor` a whole number of 0 to 1,000,000,000,000 and `currency` three capital letters.
2. **Given** an item with `price` of `null`, **When** the page is read, **Then** the item's price is `null`; `0` is free and is not the same as `null`.
3. **Given** a price that is not null and not exactly that object (a text amount, a fraction, a negative, a too-large number, a lower-case currency, a missing member), **When** the page is read, **Then** the whole page is refused as `contract_mismatch`, as for a bad `view_count`.
4. **Given** an item with no `price` member at all, **When** the page is read, **Then** the item's price is `null` and the page is read; a missing `price` is not an error, unlike a missing `view_count`, so the new SDK works against a service that has not taken content-api spec 053 yet.

---

### Edge Cases

- A cursor belongs to the sort, the currency and the range that made it; the SDK keeps none, so the developer passes the same ones with it. A service refuses a cursor from another list with `422` naming `cursor`; that is the usual `bad_query`.
- `currency`, `price_min` and `price_max` are now reserved query names in the service: before spec 053 it ignored them, now a malformed value is `422`. The SDK sends them only from its own options.
- A service that has not taken spec 053 ignores the three words, so a price filter would return unfiltered items; a price sort word it does not know is `422` naming `sort`. The README says so.
- `currency` is checked by shape only (three capital letters). The SDK has no list of currencies, never converts, rounds, formats or compares money across currencies.
- A bound that is a fraction, negative, above 1,000,000,000,000, text, `NaN` or not a number is `bad_query` naming it; an empty `currency` text is also refused (it is not "not given", as for `sort`).
- With words (`q`) and a price sort, the service only filters by the words and orders by price (content-api spec 020); the SDK adds no rule.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: `Query` MUST take optional `currency`, `price_min` and `price_max`; each given is sent once; none given adds nothing to the address.
- **FR-002**: `currency` MUST be exactly three capital letters A to Z; `price_min` and `price_max` MUST be whole numbers of 0 to 1,000,000,000,000 inclusive, a safe integer. Anything else MUST be `bad_query` naming that field, with no request and nothing thrown.
- **FR-003**: `price_min` or `price_max` without `currency` MUST be `bad_query` naming the bound; `price_min` above `price_max` MUST be `bad_query` naming `price_min`; neither sends a request.
- **FR-004**: `sort` MUST also accept `price_asc` and `price_desc`; either without `currency` MUST be `bad_query` naming `currency`, with no request. Every other `sort` rule of 0.11.0 stays.
- **FR-005**: `Item` MUST carry `price`: `{ amount_minor: number, currency: string }` or `null`, built field by field so nothing else the service sends reaches it. A price that is not null and lacks either valid member MUST refuse the whole page as `contract_mismatch`.
- **FR-006**: An item with no `price` member MUST read as `price: null` and the page is accepted. A `price` that is present but not null and not valid is still refused (FR-005).
- **FR-007**: Every other rule MUST stay: tag groups, limits, search, cursor passed through, nothing thrown, nothing kept, the script tag and the module sending the same addresses. Calls that use none of the new options send addresses byte-identical to 0.11.0.
- **FR-008**: The README and the types' comments MUST say: the new options and their rules; that a cursor belongs to the sort, currency and range; that the three names are reserved in the service; that a service without spec 053 ignores the filter and refuses the price sorts; that amounts are whole numbers of the currency's smallest unit and the SDK never converts, rounds or formats money.
- **FR-009**: The package version MUST rise to 0.12.0; the change is additive. Publishing the tag is the owner's act.

### Key Entities

- **Price**: `{ amount_minor, currency }` of one item; whole number of the smallest unit of a currency of three capital letters; `0` is free; `null` on the item means no price.
- **Price filter**: a currency with an optional minimum and maximum, part of one query.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A platform can list items in one currency, between two amounts, cheapest or dearest first, with one `fetchPage` call per page.
- **SC-002**: Calls that use none of the new options send addresses byte-identical to 0.11.0, and a page whose items all carry a valid `price` of `null` reads as before except for the new member.
- **SC-003**: A bad price option or a price option combination the service would refuse never reaches the service.
- **SC-004**: A page with one malformed price is never half-read: it is refused whole.

## Assumptions

- No conversion, rounding or display of money in the SDK: the platform decides how to show an amount (content-api spec 053's rule that the service never converts).
- The SDK has no list of currencies; the service has none either.
- content-api takes the new version in its own later spec (as specs 050 and 052 did); Listings' price field, filter and sort wait for the service deploy, the tag and that spec.
- The write side (sending a price with an item) is content-api's write API and is not in this SDK, which only reads and reports events.
