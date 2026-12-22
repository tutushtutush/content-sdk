# Contract delta: `Query.tags` takes groups (content-sdk 0.10.0, additive)

Public type: `tags?: string[] | string[][]`.

- A list of text behaves exactly as in 0.9.0.
- A list of lists: each non-empty inner list is one `tag` request parameter (tags comma-joined), in the order given. An item must match at least one tag of every group (the service's rule).
- At most 3 non-empty groups, each at most 50 tags, each tag 1 to 64 characters of `a-z 0-9 _ : -`; otherwise `bad_query` naming `tag` with no request.
- A cursor belongs to the groups in the order sent; the SDK passes both unchanged and keeps nothing.
- Script tag: `window.contentSdk.fetchPage("latest", { tags: [["place:none"], ["cars"]] })`, or queued; no loader change.

Service side (read only): content-api `specs/049-repeated-tag-groups/contracts/delivery-v1-delta.md`.
