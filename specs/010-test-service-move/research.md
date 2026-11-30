# Research: Follow the Hosted Test Service to Frankfurt

## R1. The address stays written in the live check

- **Decision**: replace the constant in `tests/live/live.test.ts`.
- **Why**: the smallest change; the value is public. An environment variable would be a new option no requirement needs.

## R2. Spec history keeps the old addresses

- **Decision**: specs 001, 002, 003 and 005, their quickstarts included, are not edited (platform-infra note).
- **Cost, stated**: the manual steps in those quickstarts name the old addresses. Use the "Hosted test service" row of `CLAUDE.md` or this feature's quickstart instead.

## R3. No release

- **Decision**: version stays 0.9.0; no tag.
- **Why**: only a test and project notes change; neither is in the package's `files`.

## R4. The live check is not changed for the new data

- **Decision**: no case is added, removed or relaxed; none is added for the `telegram` placement.
- **Limit, stated**: the first case checks item fields in a loop, so it proves nothing about items if the service returns none. The item count is reported next to the result.

## R5. Result of the run (2026-11-29, 22:16 UTC)

- Live check, one run against `https://content-api-test-fra.onrender.com`: 5 of 5 cases passed in 18 s (four reach the service; `limit` 51 is refused without sending).
- Right after, `listings/latest` and `listings/telegram` (`limit=50`) each answered 200 with 0 items and no next cursor.
- So **no item was checked**: the field list of the first case, `view_count` included, ran over an empty page, and the search and sort behaviour on real content is unproven. Running the live check again once the database holds items would close this. The case stays as it was (FR-004).
- Not checked: the allowed origins (quickstart step 3, the owner's).
- Also run: lint and typecheck clean, 2173 tests pass.
