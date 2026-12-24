# Research: Five Tag Groups

**R1 The cap is 5 (owner, 2026-12-24).** Follows content-api spec 051 (its research R1). Replaces spec 011's 3; the SDK still checks it itself. Alternative: drop the SDK check and leave it to the service (no SDK change at the next raise, but a request that is bound to fail is sent).

**R2 No address-length check.** The URL and headers must fit in about 16 KB (content-api spec 051 research R6): 3 full groups of 64-character tags fit (about 9.8 KB, for tags without `:`, which is sent as `%3A`; with very many colons even 2 full groups do not), 5 do not (about 16.3 KB) and get `431` with no CORS header, which `fetch` in a browser reports as a failed request. Documented only, as content-api's owner chose. Alternative: refuse a long address in the SDK; the headers and a proxy's limit are unknown to it, so any number would be a guess.

**R3 Release order.** A service without spec 051 (the hosted one on 2026-12-24) answers `422` for a fourth or fifth group. One to three groups work on old and new service, so the SDK may be released before the deploy.

**R4 Version 0.11.0.** Additive, as earlier features: a call refused before is now sent.
