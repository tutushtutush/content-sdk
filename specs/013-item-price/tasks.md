---
description: "Task list for item price"
---

# Tasks: Item Price

**Input**: plan.md, spec.md, research.md, data-model.md, contracts/query-delta.md, quickstart.md

Tests first (constitution V). Nothing is pushed, tagged, published or merged without the owner's go-ahead.

## Phase 1: Setup

- [X] T001 Confirm branch `013-item-price` from an up-to-date `main`, and that `npm run typecheck && npm run lint && npm run build && npm test` pass before any change

## Phase 2: User Story 1 - Filter by price (P1) 🎯 MVP

**Independent test**: currency, minimum and maximum are sent once as given; every bad value or combination is `bad_query` naming the field, with no request; no new option gives the 0.11.0 address.

- [X] T002 [P] [US1] In `tests/unit/request.test.ts` add: `currency` alone, with `price_min`, `price_max` and both sent in the address order (after `q`, before `sort`); refusals for lower-case, empty, two-letter, four-letter and non-text `currency`, and for fraction, negative, 1,000,000,000,001, text, `NaN`, `Infinity` and unsafe bounds; a bound without `currency` names the bound; a bad bound with no `currency` names the bound too (one field either way), and a bad `currency` with a bad bound names `currency` (R2 order); `price_min` above `price_max` names `price_min`; equal bounds and `0` accepted; a call with none of them equals the 0.11.0 address; see them fail
- [X] T003 [P] [US1] In `tests/unit/no-throw.test.ts` add odd values (objects with throwing `toString`, symbols, bigint, arrays) for the three options and see nothing thrown
- [X] T004 [US1] In `src/request.ts` add `checkPrice` (currency, bounds, pair) and send the three words after `q`; in `src/types.ts` add `currency`, `price_min`, `price_max` to `Query` with comments (rules, reserved names, a cursor belongs to the range, no money handling)

## Phase 3: User Story 2 - Order by price (P1)

**Independent test**: `price_asc` and `price_desc` are sent with a `currency`; without one they are `bad_query` naming `currency`; other words as before.

- [X] T005 [P] [US2] In `tests/unit/sort.test.ts` add the two words sent with `currency`, refused without it (naming `currency`, no request), `currency` with `newest` sent, `PRICE_ASC` and an empty sort still naming `sort`; see them fail
- [X] T006 [US2] In `src/request.ts` add the two words to `SORTS` and check `currency` for them; in `src/types.ts` widen `sort` and its comment (price sorts need `currency`, with `q` the service only filters by the words)

## Phase 4: User Story 3 - Item price (P1)

**Independent test**: a valid price, a free price, `null` and a missing member read as given or as `null`; a bad price refuses the whole page as `contract_mismatch`; extra members are ignored.

- [X] T007 [P] [US3] In `tests/unit/validate.test.ts` add: `{amount_minor: 150000, currency: "ETB"}` read; `0` read; `null` read; `price` missing read as `null`; an extra member ignored and absent from the result; refusals for a text or fractional or negative or too-large or unsafe amount, a missing `amount_minor`, a missing, lower-case or two-letter `currency`, a price that is a string, number, array or boolean; one bad item refuses the whole page; the result holds no member the service added; see them fail
- [X] T007a [P] [US3] Update what 0.11.0 pins: add `price: null` to `exampleItem` in `tests/contract/fixtures/delivery-v1.ts` where results are compared, add `price` to the exact key list in `tests/contract/item-view-count.test.ts` and to any other test that pins an item's keys or compares a read item with its fixture (run `npm test` after T009 and fix each failure that is only the new member); see them fail first
- [X] T008 [P] [US3] Create `tests/contract/item-price.test.ts` and its fixtures in `tests/contract/fixtures/` from content-api's `specs/053-item-price/contracts/price-api.md` (the examples: priced item, free item, no-price item, the example request address), as the earlier contract tests do
- [X] T009 [US3] In `src/validate.ts` add `parsePrice` and put `price` on the built item; in `src/types.ts` add `Price` and `Item.price` with its comment (whole smallest unit, `0` free, `null` none or from an older service, no money handling); add `Price` to the type export list in `src/index.ts`

## Phase 5: Release and polish

- [X] T010 [P] In `tests/browser/bundle.test.ts` make the built script send `currency`, a bound and a price sort and read a priced item
- [X] T011 [P] In `README.md` document the three options, the two sorts, the item's `price`, the reserved names, that a cursor belongs to sort, currency and range, what an older service does (R7), and that the SDK never converts, rounds or formats money
- [X] T012 [P] Set version `0.12.0` in `package.json`, `package-lock.json` and `tests/unit/package.test.ts`
- [X] T013 [P] Add a Feature 013 sentence to `CLAUDE.md` status
- [X] T014 Run `npm run typecheck && npm run lint && npm run build && npm test`; the bundle test of T010 is the check of the built script, no hand step

## Notes

- T002, T003, T005 and T007 were written in one new file, `tests/unit/price.test.ts` (as spec 007 did with `view-count.test.ts`), not in the four files they name. `src/price.ts` is new: the amount and currency rules shared by the query checks and the item reader.
- T007a also touched `tests/unit/loader/commands.test.ts`, `tests/unit/sort.test.ts`, `tests/unit/view-count.test.ts` and `tests/contract/delivery-v1.test.ts`.

## Dependencies

T001, then T002, T003, T005, T007, T007a, T008 (tests, see them fail), then T004, T006, T009 (T006 after T004, same file), then T010 to T013, then T014.

## Implementation strategy

All three stories are P1 and small; one pull request. MVP is US1 plus US3 (filter and show), US2 follows in the same branch.

## Phase 6: Convergence

- [X] T015 In `src/types.ts` reword the `sort` comment to name all five words and say the two price sorts need `currency` and return only items priced in it, per FR-004 and FR-008 (partial)
- [X] T016 In `src/types.ts` say in the `currency`, `price_min` and `price_max` comments that a cursor belongs to the sort, the currency and the range that made it, so the caller passes the same ones with it, per FR-008 (partial)
