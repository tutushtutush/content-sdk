# Feature Specification: Tag Groups

**Feature Branch**: `011-fetchpage-tag-groups`

**Created**: 2026-12-22

**Status**: Draft

**Input**: User description: "`fetchPage` takes several tag lists. Today the query's tags are one list, sent as one `tag` (comma-joined, any of them). content-api's public delivery accepts `tag` repeated since its spec 049 (merged and deployed 2026-12-21): each occurrence is one any-of group, an item must match every group (AND of ORs), at most 3 groups of 50 tags, a breach is `422 invalid` naming `tag`, an empty occurrence is skipped. The SDK lets a platform pass groups, for example a place group and a category group (Listings spec 122). One list behaves exactly as today. Version 0.10.0, additive."

**Builds on**: [001-delivery-client](../001-delivery-client/spec.md), [002-browser-loader](../002-browser-loader/spec.md) (merged). **Contract read from** (read only): content-api `specs/049-repeated-tag-groups/contracts/delivery-v1-delta.md`, which amends `specs/009-public-delivery-endpoint/contracts/delivery-v1.md`.

The "user" is a **platform developer** who builds a page that shows content-api items with the platform's own components. Visitors never see the SDK; they see a list narrowed by a place and a category, rendered by the platform from the data it receives.

**Why**: the service can now narrow a page by "any chosen place AND any chosen category", but `fetchPage` takes one list of tags, so a platform that uses the SDK cannot ask for it and must call the endpoint by hand. Listings needs it for its place filter (its spec 122).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A page narrows by two groups of tags (Priority: P1)

A platform developer passes two groups, for example the places a visitor chose and the categories they chose, and receives only items that have at least one tag of each group, as plain data with the cursor for the next page.

**Why this priority**: it is the whole feature; without it the platform cannot combine two filters through the SDK.

**Independent Test**: call `fetchPage` against a fake service with two groups and confirm the request carries `tag` twice, one per group, each group's tags joined by commas, in the order given; a call with one list sends the same address as v0.9.0.

**Acceptance Scenarios**:

1. **Given** two groups (`place:city:addis-ababa`, `place:none`) and (`cars`), **When** the request is sent, **Then** the address carries `tag` twice, `place:city:addis-ababa,place:none` and `cars`, written as the SDK writes every query value today (so `tag=place%3Acity%3Aaddis-ababa%2Cplace%3Anone&tag=cars`), and no other parameter the developer did not give.
2. **Given** three groups, **When** the request is sent, **Then** it carries `tag` three times, in the order given.
3. **Given** one list, in the form v0.9.0 accepts, **When** the request is sent, **Then** the address is byte-identical to the one v0.9.0 sends.
4. **Given** groups together with `limit`, `languages`, `q`, `sort` and `cursor`, **When** the request is sent, **Then** all are sent, each in its own form.
5. **Given** the result of such a call, **When** it is returned, **Then** its shape is unchanged: the same page, items and error kinds.

---

### User Story 2 - A bad group is a typed error, not a throw (Priority: P1)

A group list that the service would refuse (a tag of the wrong form, a group over the size limit, too many groups, a group that is not a list of text) is reported as a typed `bad_query` error naming `tag`, without a request, as every other bad query value is.

**Why this priority**: the SDK never throws into a platform's page, and it checks what the contract states exactly.

**Independent Test**: call `fetchPage` with each bad form; each resolves to `{ ok: false, error }` of kind `bad_query` with `fields` naming `tag`, and the fake service is never called.

**Acceptance Scenarios**:

1. **Given** a tag that breaks the tag rule (1 to 64 characters of `a-z 0-9 _ : -`) in any group, **When** the call is made, **Then** the result is `bad_query` naming `tag` and nothing is sent.
2. **Given** more groups than the service takes, or a group with more tags than it takes, **When** the call is made, **Then** the result is `bad_query` naming `tag` and nothing is sent. (Owner, 2026-12-22: the SDK checks the 3-group limit itself.)
3. **Given** a group that is not a list of text, a mix of text and lists, or a value that is not a list, **When** the call is made, **Then** the result is `bad_query` naming `tag` and nothing is sent.
4. **Given** the service refuses the groups with `422`, **When** the answer arrives, **Then** the result is the usual `bad_query` error with the field names the service gave, and no retry is made.

---

### User Story 3 - Paging keeps the groups (Priority: P2)

A platform developer takes the cursor from a page and passes it with the same groups, in the same order, for the next page. The SDK passes both unchanged and keeps nothing between calls.

**Why this priority**: a list longer than one page needs paging, but the first page already works without it.

**Independent Test**: fetch a first page with two groups, pass its cursor and the same groups for the second, and confirm both are sent as given; a fake that refuses a cursor made for other groups with `422` naming `cursor` gives a `bad_query` error naming `cursor`.

**Acceptance Scenarios**:

1. **Given** a first page with a next cursor, **When** the developer passes it with the same groups, **Then** the request carries both unchanged.
2. **Given** a cursor used with other groups, or the same groups in another order, **When** the service refuses it with `422`, **Then** the result is `bad_query` naming `cursor`, with no retry.
3. **Given** earlier calls with groups, **When** a later call gives none, **Then** it sends none: the SDK remembers no groups, no cursor and no other value.

---

### User Story 4 - Groups from a script tag (Priority: P2)

A platform that loads the SDK with the script tag calls the page-facing `fetchPage` command with groups in its query, before or after the script has loaded, and gets the same result as a developer using the module.

**Why this priority**: the script tag is the way platforms are expected to load the SDK.

**Independent Test**: in the loader's browser-like test, queue a `fetchPage` command with two groups before load, run it after, and confirm the request carries both; call the exposed method directly and confirm the same.

**Acceptance Scenarios**:

1. **Given** a command queued before load with groups, **When** it is replayed, **Then** the request carries the groups and the callback receives the result.
2. **Given** the script has loaded, **When** the page calls `fetchPage` with groups, **Then** the request carries them.
3. **Given** bad groups in a queued command, **When** it runs, **Then** the callback receives the `bad_query` result and nothing throws.

### Edge Cases

- Only non-empty groups count toward the limit of 3 (the SDK leaves empty groups out, as the service skips an empty occurrence; research R3, the owner may reverse it). The list itself holds at most 50 entries, empty or not (a size guard, research R9c). An empty group is skipped, as the service skips an empty occurrence; all groups empty (or an empty list) means no `tag`, as an empty list does today.
- The order of the groups matters to the cursor (the service ties a cursor to the groups in the order sent), not to which items match; the SDK keeps the order given and never sorts or merges groups.
- The same tag in two groups, or the same group twice, is passed through; the service judges it.
- The platform's and the placement's own tag filters are the service's and are never counted in the caps; the SDK knows nothing of them.
- A placement that does not list `tag` among its request filters ignores every group; the SDK cannot tell.
- A service older than content-api spec 049 refuses a repeated `tag` with `422` naming `tag`; the SDK returns that as the usual `bad_query`. One list still works there.
- The result type is unchanged: items hold the same fields.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The query MUST let a developer give from one to three groups of tags, each a list of tags (owner, 2026-12-22: the existing `tags` option is widened to take a list of lists as well as one list; no new field; a list that mixes text and lists is a bad value).
- **FR-002**: Each non-empty group MUST be sent as one `tag` parameter, its tags joined by commas, the groups in the order given, together with every other parameter the developer gave.
- **FR-003**: A request with one list MUST be byte-identical to what v0.9.0 sends, and a call without tags MUST send no `tag`.
- **FR-004**: An empty group MUST be left out; no non-empty group means no `tag`.
- **FR-005**: Every tag in every group MUST follow the tag rule the SDK already checks for one list, and every group MUST hold no more tags than that list may (50); a group that is not a list of text, or a value of another shape, MUST give a `bad_query` result naming `tag`, with no request.
- **FR-006**: More than the service's number (3) of non-empty groups MUST give a `bad_query` result naming `tag`, with no request (owner, 2026-12-22: the SDK checks it).
- **FR-007**: A `422` from the service for `tag` or `cursor` MUST come back as the usual `bad_query` result with the field names the service gave, with no retry.
- **FR-008**: The cursor MUST pass through unchanged; the SDK MUST NOT keep groups or cursors between calls and MUST NOT check that a cursor agrees with the groups.
- **FR-009**: The script-tag loader's page-facing `fetchPage` MUST accept groups for commands queued before load and calls after it, with the same result and error behavior.
- **FR-010**: The result MUST be unchanged in shape: the same page, items and error kinds; no new field, no new error kind. Nothing may throw or reject into a platform's page, whatever value the groups hold.
- **FR-011**: The README MUST show the option with a place-and-category example, say that an item must match every group and any tag within one, that a cursor belongs to the groups in the order sent so the caller keeps both while paging, and that the service decides what a placement filters on.
- **FR-012**: The package version MUST rise by one minor step (0.10.0, additive); publishing the tag is the owner's act.
- **FR-013**: No other parameter, no "not" filter, no groups for `language`, and no tag known to the SDK (the SDK has no platform-specific code) is added.

### Key Entities

- **Query** (existing): `tags` takes one list of tags or a list of up to three such lists (FR-001).
- No new entity, error kind or result field.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: With two or three groups, the request address carries exactly one `tag` per non-empty group, in the order given, alone and together with `limit`, `languages`, `q`, `sort` and `cursor`.
- **SC-002**: A call with one list produces a byte-identical request address to v0.9.0 in every existing test.
- **SC-003**: Every bad form listed in User Story 2 resolves to `bad_query` naming `tag` without a request, and no input makes any call throw.
- **SC-004**: A platform can show "any chosen place AND any chosen category" with one `fetchPage` call per page and no hand-built address.

## Assumptions

- The service's limits are 3 groups of 50 tags (content-api spec 049); the SDK already checks 50 tags per list.
- The tag rule is unchanged from the contract the SDK follows.
- Listings is the first user; it may call the endpoint directly until this ships. The SDK adds no place or category notion.
- Not in this feature: the version pin bump in content-api (its own later spec, as for earlier SDK versions).
