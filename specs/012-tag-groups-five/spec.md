# Feature Specification: Five Tag Groups

**Feature Branch**: `012-tag-groups-five`

**Created**: 2026-12-24

**Status**: Draft

**Input**: owner, 2026-12-24: raise `fetchPage`'s tag-group cap from 3 to 5, for content-api spec 051 (merged, commit 009976d, not deployed yet). 50 tags per group unchanged; a breach stays `bad_query` naming `tag` with no request. Document that the URL and headers must fit in about 16 KB. Version 0.11.0, additive.

**Builds on**: [011-fetchpage-tag-groups](../011-fetchpage-tag-groups/spec.md); this replaces only its number of groups (its FR-001, FR-006). **Contract read from** (read only): content-api `specs/051-tag-groups-five/contracts/delivery-v1-delta.md`.

**Why**: Listings' entity pages need entity, kind, category and place together (4 groups); 5 leaves room for one more.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A page narrows by up to five groups (Priority: P1)

A platform developer passes four or five groups of tags and receives only items that match every group.

**Why this priority**: it is the whole feature.

**Independent Test**: with a fake service, call `fetchPage` with four and with five groups and see one `tag` per group, in order; with six, see `bad_query` and no request.

**Acceptance Scenarios**:

1. **Given** four or five non-empty groups, **When** the call is made, **Then** each is sent as its own `tag`, in the order given, by the module and by the script tag.
2. **Given** six non-empty groups, **When** the call is made, **Then** the result is `bad_query` naming `tag` and nothing is sent.
3. **Given** five non-empty groups and some empty ones, **When** the call is made, **Then** the five are sent.
4. **Given** one to three groups, or one list, **When** the call is made, **Then** the address is the one 0.10.0 sends.

### Edge Cases

- A group of 51 tags is still refused; a list of more than 50 entries, empty or not, is still refused.
- A service without content-api spec 051 answers `422` naming `tag` for a fourth or fifth group; that is the usual `bad_query`, with no retry.
- The largest request the rules allow does not fit: the URL and headers together must fit in about 16 KB, and five full groups of 64-character tags do not. The service answers `431` without a cross-origin header, so a browser shows the SDK only a failed request (the usual network error). The SDK does not measure the address.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The query MUST take up to five non-empty groups of tags; more MUST give `bad_query` naming `tag` with no request.
- **FR-002**: Every other rule of spec 011 MUST stay: 50 tags per group, the tag rule, empty groups left out and not counted, 50 entries in the list, order kept, cursor passed through, nothing thrown, nothing kept.
- **FR-003**: The README MUST say the new number, that a service without content-api spec 051 refuses four or five groups, and the 16 KB limit with what the developer sees when it is passed.
- **FR-004**: The package version MUST rise to 0.11.0; the public type does not change. Publishing the tag is the owner's act.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A platform can filter by five things with one `fetchPage` call per page.
- **SC-002**: Calls with one to three groups or one list send byte-identical addresses to 0.10.0.
- **SC-003**: Six or more non-empty groups never reach the service.

## Assumptions

- No check of the address length in the SDK: content-api's owner chose to document the limit (its research R6), Listings' tags are short, and a proxy may have its own limit.
- content-api takes the new version in its own later spec.
