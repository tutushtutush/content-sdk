# Data Model: Tag Groups

**Query.tags** (existing, widened): `string[] | string[][] | undefined`.

| Input | Result |
|---|---|
| `undefined`, `[]`, `[[]]`, `[[],[]]` | no `tag` |
| `["a","b"]` | `tag=a,b` (as v0.9.0) |
| `[["a","b"],["c"]]` | `tag=a,b` then `tag=c`, in that order |
| empty groups among others | left out |
| more than 3 non-empty groups, a group over 50 tags, a tag failing `^[a-z0-9_:-]{1,64}$` | `bad_query` fields `["tag"]`, no request |
| mix of text and lists, nested deeper, non-array, non-text member | `bad_query` fields `["tag"]`, no request |

No new entity, error kind, result field or stored state. Items and pages are unchanged.
