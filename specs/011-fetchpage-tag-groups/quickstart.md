# Quickstart: validating tag groups

Prerequisites: Node 22, `npm ci`. Contract: [query-delta](contracts/query-delta.md). Shapes: [data-model](data-model.md).

```sh
npm run typecheck && npm run lint && npm test
npm run build      # the script grows by well under 1 KB
```

Tests show: two and three groups send one `tag` each in order, alone and with `limit`, `languages`, `q`, `sort`, `cursor`; one list is byte-identical to 0.9.0; every bad form is `bad_query` naming `tag` with the fake never called; no input throws; the queued and direct script-tag calls pass groups; the contract test runs requests through the service delta's `tag` rule.

Hosted check (owner, after content-api deploys 049, which it has): call `fetchPage("latest", { tags: [["place:none"], ["cars"]] })` and see only items with both.
