---
description: "Task list for five tag groups"
---

# Tasks: Five Tag Groups

**Input**: plan.md, spec.md, research.md, contracts/query-delta.md, quickstart.md

Tests first (constitution V). Nothing is pushed, tagged or merged without the owner's go-ahead.

## Phase 1: Setup

- [X] T001 Confirm branch `012-tag-groups-five` from an up-to-date `main`, and that `npm run typecheck && npm run lint && npm run build && npm test` pass before any change

## Phase 2: User Story 1 - Up to five groups (P1) 🎯 MVP

**Independent test**: four and five groups send one `tag` each; six are refused with no request.

- [X] T002 [P] [US1] In `tests/unit/request.test.ts` (tag groups) add four and five groups sent in order, move the refusal to six, and check five non-empty plus empty groups are accepted; see them fail
- [X] T003 [P] [US1] In `tests/contract/tag-groups.test.ts` follow content-api spec 051: comment and validator take 5, add five groups to the accepted cases, refuse six, update the 422 message
- [X] T004 [P] [US1] In `tests/browser/bundle.test.ts` make the direct-call test send five groups and see five `tag`s, and a sixth group give `bad_query`
- [X] T005 [US1] In `src/request.ts` set `MAX_TAG_GROUPS = 5`; in `src/types.ts` say 5 in the `tags` comment

## Phase 3: Polish and release

- [X] T006 [P] In `README.md` say 5 groups, that a service before content-api spec 051 refuses four or five, and the 16 KB limit (`431`, seen in a browser as a failed request)
- [X] T007 [P] Set version `0.11.0` in `package.json`, `package-lock.json` and `tests/unit/package.test.ts`
- [X] T008 [P] Add a Feature 012 sentence to `CLAUDE.md` status
- [X] T009 Run `npm run typecheck && npm run lint && npm run build && npm test`

## Dependencies

T001, then T002 to T004, then T005, then T006 to T008, then T009.
