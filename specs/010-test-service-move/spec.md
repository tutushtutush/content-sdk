# Feature Specification: Follow the Hosted Test Service to Frankfurt

**Feature Branch**: `010-test-service-move`

**Created**: 2026-11-29

**Status**: Draft

**Input**: Note from platform-infra, 2026-11-29, passed on by the owner.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Check the SDK against the running test service (Priority: P1)

A maintainer runs the optional live check and it talks to the test service that is running. The project notes name that service and the origins it allows.

**Why this priority**: The old service was suspended on 2026-11-29 and answers 503, so the live check cannot pass.

**Independent Test**: Run the live check once with it switched on; search the current files for the old addresses.

**Acceptance Scenarios**:

1. **Given** the new service holds the `listings` platform and `latest` placement, **When** the live check runs, **Then** every case reaches `https://content-api-test-fra.onrender.com` and its result is reported as it is.
2. **Given** the change, **When** a maintainer reads the project notes, **Then** they find the new service address, platform `listings`, placements `latest` and `telegram`, and allowed origins `https://listings-test-fra.vercel.app` and `http://localhost:3000`.

### Edge Cases

- The free service is asleep: the first request may be slow; the existing 90 second limit applies.
- The new database holds little data: a case that fails for missing data is reported as such. The check is not changed to make it pass.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The live check MUST use `https://content-api-test-fra.onrender.com`.
- **FR-002**: The project notes MUST state the address, platform, placements and allowed origins of scenario 2.
- **FR-003**: No file outside `specs/` may name either old address. Earlier specs stay as written.
- **FR-004**: The live check's cases, expectations and time limit MUST NOT change.
- **FR-005**: The SDK's source, public contract, version (0.9.0) and built files MUST NOT change; there is no release.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A search of files outside `specs/` finds 0 occurrences of the old addresses.
- **SC-002**: One run of the live check against the new service is reported case by case, with how many items the service returned.

## Assumptions

- The addresses, placements and origins are as platform-infra stated them; the SDK cannot read the origin list from the service.
- The allowed-origin browser check stays a manual step for the owner, as in specs 001 and 002.
