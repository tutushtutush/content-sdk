import { fetchPage } from "../../src/fetch-page";
import { exampleItem, fakeFetch, target } from "./fixtures/delivery-v1";

// Rules and examples read from content-api specs/053-item-price/contracts/price-api.md (read only): an item
// carries price, null or { amount_minor, currency } (a whole number of the smallest unit, 0 to
// 1,000,000,000,000, 0 is free; three capital letters); delivery reads currency, price_min and price_max and
// the sorts price_asc and price_desc, the sorts needing currency. Example request there:
//   GET /api/v1/delivery/listings/home?currency=ETB&price_min=100000&price_max=500000&sort=price_asc

const KEYS = ["created_at", "description", "id", "images", "language", "platform", "price", "tags", "title", "url", "view_count"];

describe("item price contract (content-api spec 053)", () => {
  it("Answers: the contract's priced item, a free item and an item with no price are read as sent", async () => {
    const items = [
      { ...exampleItem, id: "a", price: { amount_minor: 150000, currency: "ETB" } },
      { ...exampleItem, id: "b", price: { amount_minor: 0, currency: "ETB" } },
      { ...exampleItem, id: "c", price: null },
    ];
    const { fn } = fakeFetch(200, { items, next_cursor: null });
    const result = await fetchPage(target, undefined, { fetch: fn });
    expect(result).toEqual({ ok: true, page: { items, nextCursor: null } });
    if (result.ok) for (const item of result.page.items) expect(Object.keys(item).sort()).toEqual(KEYS);
  });

  it("Answers: an item from a service before spec 053 (no price member) reads as null", async () => {
    const old: Record<string, unknown> = { ...exampleItem };
    delete old.price;
    const { fn } = fakeFetch(200, { items: [old], next_cursor: "c" });
    const result = await fetchPage(target, undefined, { fetch: fn });
    expect(result).toEqual({ ok: true, page: { items: [{ ...exampleItem, price: null }], nextCursor: "c" } });
  });

  it("Requests: the contract's example request is sent as written", async () => {
    const { fn, calls } = fakeFetch(200, { items: [], next_cursor: null });
    await fetchPage(target, { currency: "ETB", price_min: 100000, price_max: 500000, sort: "price_asc" }, { fetch: fn });
    expect(new URL(calls[0]?.url ?? "").search).toBe("?currency=ETB&price_min=100000&price_max=500000&sort=price_asc");
  });

  it("Requests: the price words go with tag groups and words, each once", async () => {
    const { fn, calls } = fakeFetch(200, { items: [], next_cursor: null });
    await fetchPage(target, { tags: [["a"], ["b"]], q: "car", currency: "USD", price_max: 9, sort: "price_desc" }, { fetch: fn });
    const params = new URL(calls[0]?.url ?? "").searchParams;
    expect(params.getAll("currency")).toEqual(["USD"]);
    expect(params.getAll("price_max")).toEqual(["9"]);
    expect(params.getAll("sort")).toEqual(["price_desc"]);
    expect(params.getAll("tag")).toEqual(["a", "b"]);
  });

  it("Errors: the service's 422 naming a price word is bad_query naming it, with one request", async () => {
    const body = { error: { code: "invalid", message: "bad", details: { fields: [{ field: "price_min", message: "price_min needs currency" }] } } };
    const { fn, calls } = fakeFetch(422, body);
    const result = await fetchPage(target, { currency: "ETB", price_min: 1 }, { fetch: fn });
    expect(result).toMatchObject({ ok: false, error: { kind: "bad_query", status: 422, fields: ["price_min"] } });
    expect(calls).toHaveLength(1);
  });
});
