# Quickstart: validating five tag groups

```sh
npm run typecheck && npm run lint && npm run build && npm test
```

Tests show: four and five groups send one `tag` each; six are `bad_query` with no request; one to three groups are unchanged.

Hosted check (after content-api deploys spec 051): `fetchPage("latest", { tags: [["a"], ["b"], ["c"], ["d"]] })` answers `ok`.
