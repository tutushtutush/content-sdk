---
description: "Task list for tag groups (Query.tags takes a list of lists)"
---

# Tasks: Tag Groups

**Input**: [plan.md](plan.md), [spec.md](spec.md), [research.md](research.md) (R1 to R8), [data-model.md](data-model.md), [contracts/query-delta.md](contracts/query-delta.md), [quickstart.md](quickstart.md)

**Tests**: included (constitution V). Write each test before the code it checks and see it fail. Network is always a fake `fetch`.

**Rules for every task**: no runtime dependency; no module-level state, cookie or storage; nothing throws or rejects into the page; the loader, `fetch-page.ts`, events and validation of answers are not edited; every existing test passes **unedited** except the version pin in `tests/unit/package.test.ts` (line 20 name and line 25 assertion, `0.9.0` becomes `0.10.0`, T017); a plain list of text sends the same address as 0.9.0 (SC-002); no new field, export or error kind. Nothing is pushed, tagged or merged without the owner's go-ahead; the owner tags `v0.10.0` after the merge and content-api takes it in a pin-bump spec.

## Format: `[ID] [P?] [Story] Description`

Markers: `[ ]` open, `[X]` done. **[P]** can run in parallel (different files, no open dependency).

Stories: US1 groups narrow a page, US2 a bad group is a typed error, US3 paging keeps the groups, US4 groups from the script tag.

---

## Phase 1: Setup

- [X] T001 Confirm branch `011-fetchpage-tag-groups` (from `main` at v0.9.0) and that `npm run typecheck`, `npm run lint`, `npm test` and `npm run build` pass before any change; note the size of `dist/content-sdk.js` for T018

## Phase 2: Foundational

- [X] T002 In `src/types.ts` widen `Query.tags` to `string[] | string[][]` with a doc comment: one list is any-of; a list of lists is one group each, an item must match every group, at most 3 non-empty groups of 50 tags, order kept and tied to the cursor, "the SDK keeps none". `npm run typecheck` and every existing test still pass unedited

**Checkpoint**: the type exists; behaviour unchanged.

---

## Phase 3: User Story 1 - Groups narrow a page (P1) 🎯 MVP

**Independent test**: with a fake service, two groups send `tag` twice in order; one list sends the 0.9.0 address.

- [X] T003 [P] [US1] In `tests/unit/request.test.ts` add failing tests (a `describe("tag groups")`): two groups send `tag` twice, in order, percent-encoded as today (`place%3Acity%3Aaddis-ababa%2Cplace%3Anone`, `cars`); three groups send three; `[["a","b"]]` sends the same address as `["a","b"]`; `["a","b"]` is byte-identical to the 0.9.0 address; groups with `limit`, `languages`, `q`, `sort` and `cursor` send each in its own form; order is kept, never sorted; the same tag in two groups is passed through
- [X] T004 [P] [US1] In `tests/unit/request.test.ts` add failing tests for empties: `[]`, `[[]]`, `[[], []]` send no `tag`; `[["a"], [], ["b"]]` sends two; `[["a"],[],["b"],["c"]]` is accepted and `[["a"],["b"],["c"],["d"]]` is refused (R3)
- [X] T005 [US1] In `src/request.ts` add a `checkTags` that returns the list of group strings or a `bad_query` naming `tag`: a list whose every member is text takes today's `checkList` path (one group); a list whose every member is an array is checked group by group with the existing 50-tag limit and `TAG` rule, empty groups dropped, more than 3 left is an error; any other mix or shape is an error. In `buildRequestUrl` replace the `tag` block with `params.append("tag", group)` for each group. T003 and T004 pass; all existing tests pass unedited
- [X] T006 [US1] In a new file `tests/contract/tag-groups.test.ts`, in the style of `delivery-sort.test.ts` add a contract test that runs the requests of T003 through a validator of the service delta's `tag` rule (1 to 3 occurrences, 1 to 50 values each, value rule) and the result shape is unchanged (US1 scenario 5)

**Checkpoint**: MVP: groups work through the module.

---

## Phase 4: User Story 2 - A bad group is a typed error (P1)

**Independent test**: every bad form is `bad_query` naming `tag`; the fake is never called.

- [X] T007 [P] [US2] In `tests/unit/request.test.ts` add tests: a bad tag in any group; a group of 51 tags (and 50 accepted); four non-empty groups; text mixed with lists (`[["a"],"b"]`, `["a",["b"]]`); nested deeper (`[[["a"]]]`); a non-array group (`[null]`, `[5]`, `[{}]`); `tags` not a list (`"cars"`, `5`, `{}`, `null`) each give `fields` `["tag"]`
- [X] T008 [P] [US2] In `tests/unit/no-throw.test.ts` add rows to the existing table: groups holding a getter that throws, a Proxy, a sparse list, a frozen list, `Symbol`, a very large group list; each resolves, never throws, and the fake fetch is never called (FR-010)
- [X] T009 [US2] In `tests/unit/fetch-page.test.ts`, beside the existing `422` test, add a test using `fakeFetch(422, body)` (as the `q` test at line 192 does) that a `422` naming `tag` from the service for repeated tags gives the usual `bad_query` with those fields, and that `calls` has length 1 (no retry) (R8)

---

## Phase 5: User Story 3 - Paging keeps the groups (P2)

- [X] T010 [US3] In `tests/unit/paging.test.ts` add tests: a cursor is sent with the same groups unchanged; a `422` naming `cursor` for other groups gives `bad_query` naming `cursor` with no retry; a later call without groups sends none (no memory)

---

## Phase 6: User Story 4 - Groups from a script tag (P2)

- [X] T011 [P] [US4] In `tests/unit/loader/commands.test.ts` add tests: a queued `fetchPage` with groups passes the query to the library unchanged; bad groups give the `bad_query` result to the callback and nothing throws
- [X] T012 [P] [US4] In `tests/browser/bundle.test.ts` add a test in the style of the `sort` one (line 132): the built script sends two `tag` parameters for a command queued before load and for a direct call after it. This needs `npm run build` first (the test reads `dist/`)

---

## Phase 7: Polish and release

- [X] T013 [P] Update `README.md`: the `tags` option with a place-and-category example (`tags: [["place:city:addis-ababa", "place:none"], ["cars"]]`); an item must match every group and any tag within one; at most 3 groups of 50; a cursor belongs to the groups in the order sent, so keep both while paging; the service decides what a placement filters on and an older service refuses repeated `tag` with `bad_query`; the script tag takes the same option; the `bad_query` table row and the script-tag query list mention groups
- [X] T014 [P] Update `CLAUDE.md` status with a Feature 011 sentence (tag groups, version `0.10.0`, built on `011-fetchpage-tag-groups`, owner tags `v0.10.0` after the merge, content-api takes it in a pin-bump spec)
- [X] T016 Set `"version": "0.10.0"` in `package.json` and `package-lock.json` (both places)
- [X] T017 Edit `tests/unit/package.test.ts` lines 20 and 25 only (`0.9.0` becomes `0.10.0`)
- [X] T018 Run `npm run typecheck && npm run lint && npm test && npm run build`; confirm `dist/content-sdk.js` grew by under 1 KB (SC bound in plan) and the browser test passes
- [X] T019 Mark tasks done, record any reversal in `research.md`, and report to the owner; commit only when asked, and never push, tag or merge

---

## Dependencies

T001 → T002 → T003/T004 → T005 → T006. US2 (T007 to T009) follows T005 (T007, T008 can be written alongside T003). US3 and US4 need T005; T012 needs a build. Polish after all stories; T016 before T017 and T018.

## Parallel examples

T003 with T004; T007 with T008; T011 with T012; T013 with T014.

## Strategy

MVP is Phase 3 (US1), which is the whole value; US2 is the safety half and ships in the same pull request. One small PR for the whole feature.
