import { fetchPage } from "../../src/fetch-page";
import { examplePage, target } from "../contract/fixtures/delivery-v1";

const KINDS = ["unknown_placement", "origin_not_allowed", "bad_query", "unavailable", "network", "contract_mismatch", "invalid_target"];

const answer = (status: number, text: string) =>
  (async () => ({ status, text: async () => text })) as unknown as typeof fetch;
const rejects = (value: unknown) =>
  (async () => {
    throw value;
  }) as unknown as typeof fetch;

// [label, call]: every one is a broken outcome, and none may reject.
const cases: Array<[string, () => Promise<unknown>]> = [
  ["network failure", () => fetchPage(target, undefined, { fetch: rejects(new TypeError("Failed to fetch")) })],
  ["rejects with undefined", () => fetchPage(target, undefined, { fetch: rejects(undefined) })],
  ["sync throw", () => fetchPage(target, undefined, { fetch: (() => { throw new Error("x"); }) as unknown as typeof fetch })],
  ["not JSON", () => fetchPage(target, undefined, { fetch: answer(200, "nope") })],
  ["JSON null", () => fetchPage(target, undefined, { fetch: answer(200, "null") })],
  ["JSON array", () => fetchPage(target, undefined, { fetch: answer(200, "[]") })],
  ["items not a list", () => fetchPage(target, undefined, { fetch: answer(200, '{"items":1,"next_cursor":null}') })],
  ["missing next_cursor", () => fetchPage(target, undefined, { fetch: answer(200, '{"items":[]}') })],
  ["item missing fields", () => fetchPage(target, undefined, { fetch: answer(200, '{"items":[{}],"next_cursor":null}') })],
  ["wrong type title", () => fetchPage(target, undefined, { fetch: answer(200, JSON.stringify({ items: [{ ...examplePage.items[0], title: 1 }], next_cursor: null })) })],
  ["404", () => fetchPage(target, undefined, { fetch: answer(404, "") })],
  ["403", () => fetchPage(target, undefined, { fetch: answer(403, "") })],
  ["422", () => fetchPage(target, undefined, { fetch: answer(422, "{") })],
  ["500", () => fetchPage(target, undefined, { fetch: answer(500, "boom") })],
  ["503", () => fetchPage(target, undefined, { fetch: answer(503, "") })],
  ["fetch returns undefined", () => fetchPage(target, undefined, { fetch: (async () => undefined) as unknown as typeof fetch })],
  ["fetch returns a string", () => fetchPage(target, undefined, { fetch: (async () => "ok") as unknown as typeof fetch })],
  ["undefined target", () => fetchPage(undefined as never)],
  ["null target", () => fetchPage(null as never)],
  ["target is a string", () => fetchPage("x" as never)],
  ["query is a string", () => fetchPage(target, "limit=1" as never)],
  ["query limit wrong type", () => fetchPage(target, { limit: "5" as never })],
  ["query tags wrong type", () => fetchPage(target, { tags: 5 as never })],
  ["query q is a number", () => fetchPage(target, { q: 5 as never })],
  ["query q is an object", () => fetchPage(target, { q: {} as never })],
  ["query q is a list", () => fetchPage(target, { q: ["a"] as never })],
  ["query q is null", () => fetchPage(target, { q: null as never })],
  ["query q is 101 characters", () => fetchPage(target, { q: "x".repeat(101) })],
  ["query q is a lone surrogate", () => fetchPage(target, { q: "\uD800" })],
  ["query sort is a number", () => fetchPage(target, { sort: 5 as never })],
  ["query sort is an object", () => fetchPage(target, { sort: {} as never })],
  ["query sort is a list", () => fetchPage(target, { sort: ["popular"] as never })],
  ["query sort is null", () => fetchPage(target, { sort: null as never })],
  ["query sort is true", () => fetchPage(target, { sort: true as never })],
  ["query sort is empty", () => fetchPage(target, { sort: "" as never })],
  ["query sort is in the wrong case", () => fetchPage(target, { sort: "Popular" as never })],
  ["query sort is a symbol", () => fetchPage(target, { sort: Symbol("popular") as never })],
  ["query sort is an object whose toString throws", () => fetchPage(target, { sort: { toString: () => { throw new Error("no"); } } as never })],
  ["options is a string", () => fetchPage(target, undefined, "x" as never)],
  ["fetch option is not a function", () => fetchPage(target, undefined, { fetch: 5 as never })],
];

describe("fetchPage never throws or rejects", () => {
  // A non-function `fetch` option falls back to the global one; keep it off the real network.
  const original = globalThis.fetch;
  beforeAll(() => {
    globalThis.fetch = rejects(new TypeError("offline")) as typeof fetch;
  });
  afterAll(() => {
    globalThis.fetch = original;
  });

  it("has at least 20 cases", () => {
    expect(cases.length).toBeGreaterThanOrEqual(20);
  });

  it.each(cases)("%s", async (_label, call) => {
    const result = (await call()) as { ok: boolean; error?: { kind: string } };
    expect(result.ok).toBe(false);
    expect(KINDS).toContain(result.error?.kind);
  });
});

describe("tag groups never throw (spec 011)", () => {
  const getter = [["a"]];
  Object.defineProperty(getter, 0, { get: () => { throw new Error("boom"); } });
  const forms: Array<[string, unknown]> = [
    ["a getter that throws", getter],
    ["a proxy that throws", new Proxy([["a"]], { get() { throw new Error("boom"); } })],
    ["a group that is a proxy that throws", [new Proxy(["a"], { get() { throw new Error("boom"); } })]],
    ["a sparse list", Object.assign([], { length: 2, 1: ["a"] })],
    ["a sparse group", [Object.assign([], { length: 2, 1: "a" })]],
    ["a symbol", [[Symbol("a")]]],
    ["a million groups", Array(1_000_000).fill(["a"])],
    ["a mixed list", [["a"], "b"]],
  ];

  it("a frozen list is a valid value and sends", async () => {
    const calls: string[] = [];
    const fn = (async (url: string) => { calls.push(url); return { status: 200, text: async () => JSON.stringify({ items: [], next_cursor: null }) }; }) as unknown as typeof fetch;
    const frozen = Object.freeze([Object.freeze(["a"]), Object.freeze(["b"])]);
    expect(await fetchPage(target, { tags: frozen as never }, { fetch: fn })).toMatchObject({ ok: true });
    expect(new URL(calls[0]).searchParams.getAll("tag")).toEqual(["a", "b"]);
  });

  it.each(forms)("%s is a bad_query and sends nothing", async (_label, tags) => {
    const calls: unknown[] = [];
    const fn = (async (...args: unknown[]) => { calls.push(args); return { status: 200, text: async () => "{}" }; }) as unknown as typeof fetch;
    const result = (await fetchPage(target, { tags: tags as never }, { fetch: fn })) as { ok: boolean; error?: { kind: string; fields?: string[] } };
    expect(result.ok).toBe(false);
    expect(result.error).toMatchObject({ kind: "bad_query", fields: ["tag"] });
    expect(calls).toHaveLength(0);
  });
});
