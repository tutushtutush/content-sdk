import { fetchPage } from "../../src/fetch-page";
import { errorBody, fakeFetch, target } from "./fixtures/delivery-v1";

// Rules read from content-api specs/049-repeated-tag-groups and 051-tag-groups-five, contracts (read only):
// `tag` is given 1 to 5 times; each occurrence is comma-separated, 1 to 50 values of 1 to 64 characters of
// `a-z 0-9 _ : -`; an item matches every group. The validator below is that rule, applied to what the SDK sends.

const VALUE = /^[a-z0-9_:-]{1,64}$/;
function serviceAccepts(search: URLSearchParams): boolean {
  const groups = search.getAll("tag");
  if (groups.length > 5) return false;
  return groups.every((group) => {
    const values = group.split(",");
    return values.length >= 1 && values.length <= 50 && values.every((v) => VALUE.test(v));
  });
}

const empty = { items: [], next_cursor: null };

describe("repeated tag contract (content-api specs 049 and 051)", () => {
  it.each([
    [[["a"]]],
    [[["place:city:addis-ababa", "place:none"], ["cars"]]],
    [[["a"], ["b"], ["c"]]],
    [[["a"], ["b"], ["c"], ["d"], ["e"]]],
    [[["a"], [], ["b"]]],
    [[Array(50).fill("a"), ["b"]]],
    [["a", "b"]],
  ])("every request for %j is one the service accepts, and nothing the caller did not give", async (tags) => {
    const { fn, calls } = fakeFetch(200, empty);
    const result = await fetchPage(target, { tags }, { fetch: fn });
    expect(result).toEqual({ ok: true, page: { items: [], nextCursor: null } });
    const search = new URL(calls[0].url).searchParams;
    expect(serviceAccepts(search)).toBe(true);
    expect([...search.keys()].every((key) => key === "tag")).toBe(true);
  });

  it("a request the service would refuse is refused before it is sent", async () => {
    const { fn, calls } = fakeFetch(200, empty);
    for (const tags of [[["a"], ["b"], ["c"], ["d"], ["e"], ["f"]], [Array(51).fill("a")], [["A"]], [["a,b"]], [[""]]]) {
      expect(await fetchPage(target, { tags }, { fetch: fn })).toMatchObject({ ok: false, error: { kind: "bad_query", fields: ["tag"] } });
    }
    expect(calls).toHaveLength(0);
  });

  it("422 invalid naming tag is a bad_query naming tag, and no retry", async () => {
    const body = errorBody("invalid", "request is not valid", { fields: [{ field: "tag", message: "at most 5 tag groups" }] });
    const { fn, calls } = fakeFetch(422, body);
    const result = await fetchPage(target, { tags: [["a"], ["b"]] }, { fetch: fn });
    expect(result).toMatchObject({ ok: false, error: { kind: "bad_query", status: 422, fields: ["tag"] } });
    expect(calls).toHaveLength(1);
  });
});
