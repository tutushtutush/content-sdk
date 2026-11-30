# Tasks: Follow the Hosted Test Service to Frankfurt

**Input**: [spec.md](spec.md), [plan.md](plan.md), [research.md](research.md), [quickstart.md](quickstart.md)

## Phase 1: User Story 1 - Check the SDK against the running test service (P1)

**Independent test**: quickstart steps 1 and 2.

- [X] T001 [P] [US1] Set `baseUrl` to `https://content-api-test-fra.onrender.com` in `tests/live/live.test.ts`; change nothing else (FR-001, FR-004)
- [X] T002 [P] [US1] In `CLAUDE.md`, update the "Hosted test service" row (address; platform `listings`; placements `latest` and `telegram`; allowed origins `https://listings-test-fra.vercel.app` and `http://localhost:3000`) and add one status sentence for feature 010 (FR-002, FR-005)
- [X] T003 [US1] Search the files outside `specs/` for the old addresses; expect none (FR-003, SC-001)
- [X] T004 [US1] Run `npm run lint`, `npm run typecheck` and `npm test`; confirm `src/` and `package.json` are unchanged (FR-005)
- [X] T005 [US1] Run the live check once, `CONTENT_SDK_LIVE=1 npm test -- tests/live`, count the returned items, and record both in `specs/010-test-service-move/research.md` (SC-002)

## Dependencies

T001 and T002 first (parallel), then T003 to T005.
