# Implementation Plan: Five Tag Groups

**Branch**: `012-tag-groups-five` | **Date**: 2026-12-24 | **Spec**: [spec.md](spec.md)

## Summary

`MAX_TAG_GROUPS` in `src/request.ts` goes from 3 to 5. The doc comment, README, CLAUDE.md, tests and the version (0.11.0) move with it (research R1 to R4).

## Technical Context

**Language/Version**: TypeScript 5.9 strict, ES2020. **Dependencies**: none. **Storage**: none. **Testing**: Jest (request unit, contract, jsdom bundle). **Constraints**: never throws; one to three groups byte-identical to 0.10.0. **Scope**: one constant.

## Constitution Check

I headless, III no dependencies, V testable, VI small surface: pass (no new option, field or error kind). II untrusted input: pass, the checks stay. IV contract-first and versioned: pass, `contracts/query-delta.md` first, contract test follows the service's delta, minor version. No violations before or after design.

## Project Structure

```text
src/request.ts                  the constant
src/types.ts                    doc comment
tests/unit/request.test.ts      limits
tests/contract/tag-groups.test.ts  the service's new rule
tests/browser/bundle.test.ts    five groups from the built script
tests/unit/package.test.ts      version
package.json, package-lock.json, README.md, CLAUDE.md
```

**Structure Decision**: existing single project.

## Complexity Tracking

None.
