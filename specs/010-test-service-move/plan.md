# Implementation Plan: Follow the Hosted Test Service to Frankfurt

**Branch**: `010-test-service-move` | **Date**: 2026-11-29 | **Spec**: [spec.md](spec.md)

## Summary

Change the service address in the live check and the "Hosted test service" row of `CLAUDE.md`, then run the live check once.

## Technical Context

**Language/Version**: TypeScript, Node.js 22 (unchanged)
**Primary Dependencies**: none added
**Storage**: N/A
**Testing**: Jest; the live check runs only with `CONTENT_SDK_LIVE=1`
**Target Platform**: unchanged
**Project Type**: library
**Constraints**: no source, contract, version or build change; no release
**Scale/Scope**: two files outside `specs/`

## Constitution Check

| Principle | Result |
|---|---|
| I Headless, II Untrusted input, III No dependencies | Pass: no source change |
| IV Contract-first and versioned | Pass: no public API change, so no version bump |
| V Clean, testable code | Pass: the live check's expectations are unchanged |
| VI Small, honest surface | Pass: nothing added |
| Workflow | Pass: spec-kit on its own branch; push and merge wait for the owner |

## Project Structure

```text
specs/010-test-service-move/   spec.md, plan.md, research.md, quickstart.md, tasks.md, checklists/
tests/live/live.test.ts        baseUrl
CLAUDE.md                      "Hosted test service" row, status line
```

No `data-model.md` or `contracts/`: there is no data or interface change.
