# Contract delta: five tag groups (content-sdk 0.11.0, additive)

Amends [spec 011's delta](../../011-fetchpage-tag-groups/contracts/query-delta.md): at most **5** non-empty groups (was 3); six or more is `bad_query` naming `tag` with no request. Nothing else changes.

The URL and headers of a request must fit in about 16 KB; the largest values the rules allow do not, and the service answers `431` without a cross-origin header.

Service side (read only): content-api `specs/051-tag-groups-five/contracts/delivery-v1-delta.md`.
