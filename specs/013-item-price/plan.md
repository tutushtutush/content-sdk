# Implementation Plan: Item Price

**Branch**: `013-item-price` | **Date**: 2026-12-31 | **Spec**: [spec.md](spec.md)

## Summary

`fetchPage`'s query gains `currency`, `price_min` and `price_max` and two sort words; `Item` gains `price`. All of it is in `src/request.ts` (the checks and the address), `src/validate.ts` (the item) and `src/types.ts`. README, CLAUDE.md, tests and the version (0.12.0) move with it (research R1 to R8). Extra members inside `price` are ignored (research R5, owner's choice).

## Technical Context

**Language/Version**: TypeScript 5.9 strict, ES2020. **Dependencies**: none. **Storage**: none. **Testing**: Jest (request and validate unit, contract with fixtures from content-api's price contract, jsdom bundle). **Constraints**: never throws; a call with none of the new options is byte-identical to 0.11.0. **Scope**: one new check function pair, one new item parser, no new error kind.

## Constitution Check

I headless, III no dependencies, VI small surface: pass (five query words the service already defines, one item member, no new error kind, no formatting or conversion). II untrusted input: pass, every value is checked by shape and the item is built field by field. IV contract-first and versioned: pass, `contracts/query-delta.md` first, the contract test reads the service's examples, minor version; the rule "ignore fields it does not recognize" is why R5 ignores extra members of `price`. V testable: pass. No violations before or after design.

## Project Structure

```text
src/request.ts                       currency, price_min, price_max, two sort words
src/validate.ts                      parsePrice, price on the item
src/types.ts                         Query, Item, Price, comments
tests/unit/request.test.ts           limits and refusals
tests/unit/sort.test.ts              the two sort words
tests/unit/validate.test.ts          price shapes
tests/unit/no-throw.test.ts          odd values
tests/contract/item-price.test.ts    the service's price contract
tests/contract/fixtures/             price examples
tests/browser/bundle.test.ts         the built script sends the words
tests/unit/package.test.ts           version
package.json, package-lock.json, README.md, CLAUDE.md
```

**Structure Decision**: existing single project.

## Complexity Tracking

None.
