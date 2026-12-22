# Research: Tag Groups

**R1 Shape of the option (owner, 2026-12-22).** `tags` is widened to `string[] | string[][]`. No new field. A list mixing text and lists is `bad_query` naming `tag`. Rejected: a second field (`tagGroups`), which would leave two ways to say one list and need a rule for both given.

**R2 Group limit checked by the SDK (owner, 2026-12-22).** More than 3 groups is `bad_query` naming `tag`, no request. Each group keeps the existing 50-tag and tag-rule checks.

**R3 Do empty groups count toward the 3? Decision (recommended, owner may reverse): no, only non-empty groups count.** The service skips an empty occurrence, and the SDK leaves empty groups out, so what is sent never exceeds 3. Counting given groups would refuse a call the service would accept. Alternative: count all given (stricter, simpler to explain). The list itself is still capped at 50 entries, empty or not (R9c), so the cap is a guard on size, not on groups. Boundary tests cover both `[[a],[],[b],[c]]` (accepted) and four non-empty (refused).

**R4 One list stays byte-identical.** `["a","b"]` (a list of text) takes the v0.9.0 path unchanged: one `tag`, comma-joined. `[]` sends none. A list of lists is a different shape, so no ambiguity. `[["a","b"]]` sends the same address as `["a","b"]`.

**R5 Encoding.** Repeats use `URLSearchParams.append`, so every value is percent-encoded as today (`:` as `%3A`, `,` as `%2C`); the service decodes them. The contract's example is written decoded.

**R6 Loader.** The loader passes the query to `fetchPage` unchanged, so it needs no code; tests prove queued and direct calls. The service's delta says "the browser script sends one tag; several is a later change in content-sdk": that is this feature.

**R7 Cursor.** Passed unchanged; the SDK does not check agreement with the groups (the service answers `422` naming `cursor`). Group order is kept, never sorted.

**R8 Old service.** A service before content-api spec 049 answers `422` naming `tag` for a repeated `tag`; that is the usual `bad_query`. Documented in the README.

**R9 Found while building.** (a) `Array.prototype.every` skips holes, so a sparse list such as `[ , ["a"]]` first read as valid with an empty group; the shape check and the group loop are now indexed and a hole is a bad value. (b) The caller's list can throw when read (a getter, a proxy), and `buildRequestUrl` is not wrapped by `fetchPage`, so the tag check catches and reports `bad_query` naming `tag`; other options keep their older behaviour (a throwing getter on `limit` still rejects: pre-existing, left alone as out of scope). (c) A list of more than 50 groups is refused before its members are read, so a huge list costs nothing. (d) Built script: 15,068 bytes, up 504 from 14,564.
