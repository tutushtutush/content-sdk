# Implementation Plan: Tag Groups

**Branch**: `011-fetchpage-tag-groups` | **Date**: 2026-12-22 | **Spec**: [spec.md](spec.md)

## Summary

`Query.tags` accepts a list of lists as well as a list. `buildRequestUrl` in `src/request.ts` sends one `tag` per non-empty group (`URLSearchParams.append`), checks at most 3 groups, and reuses today's per-group checks (50 tags, tag rule). A plain list takes the old path, so its address is byte-identical. The loader needs no code. Version 0.10.0; README, CLAUDE.md and the version pin move with it (research R1 to R8).

## Technical Context

**Language/Version**: TypeScript 5.9 strict, ES2020 (unchanged). **Dependencies**: none. **Storage**: none. **Testing**: Jest: request unit tests, no-throw, loader commands, contract test, jsdom bundle test. **Constraints**: never throws; one list byte-identical to 0.9.0; script grows under 1 KB (dist is 14,564 bytes at last build). **Scope**: about 20 lines of code.

## Constitution Check

| Principle | Status |
|---|---|
| I Headless | pass: plain data in, address out |
| II Untrusted input | pass: caller values validated before use; nothing printed |
| III No dependencies | pass |
| IV Contract-first | pass: `contracts/query-delta.md` first; contract test uses the service's `tag` rule |
| V Clean, testable | pass: pure function, plain-value tests |
| VI Small surface | pass: no new field or error kind, no default, no memory |

No violations. Re-check after design: unchanged.

## Project Structure

```text
specs/011-fetchpage-tag-groups/  spec.md plan.md research.md data-model.md quickstart.md contracts/query-delta.md checklists/ tasks.md
src/types.ts                     Query.tags: string[] | string[][], documented
src/request.ts                   group check and repeated tag
tests/unit/request.test.ts       groups, order, limits, empties, bad forms, byte-identity
tests/unit/no-throw.test.ts      hostile tags values
tests/unit/loader/commands.test.ts  queued groups
tests/contract/delivery-v1.test.ts  repeated tag rule from the service delta
tests/browser/bundle.test.ts     built script sends groups
tests/unit/package.test.ts       version 0.10.0
package.json, package-lock.json, README.md, CLAUDE.md
```

**Structure Decision**: existing single project; no new module.

## Complexity Tracking

None.
