import { fetchPage } from "../../src/fetch-page";
import { buildRequestUrl } from "../../src/request";
import { parsePage } from "../../src/validate";
import { exampleItem, fakeFetch, target } from "../contract/fixtures/delivery-v1";

// The price options and the item's price (spec 013): sending, refusing, reading, and never throwing.

const t = { baseUrl: "https://api.example.com", platformId: "listings", placementId: "latest" };
const search = (query: object) => {
  const r = buildRequestUrl(t, query as never);
  if ("error" in r) throw new Error(`unexpected error ${r.error.kind}`);
  return new URL(r.url).search;
};
const refused = (query: object) => {
  const r = buildRequestUrl(t, query as never);
  if (!("error" in r)) throw new Error("expected a refusal");
  return r.error;
};

const TOO_BIG = 1_000_000_000_001;

describe("price options: sending", () => {
  it("sends currency alone", () => expect(search({ currency: "ETB" })).toBe("?currency=ETB"));

  it("sends each bound and both, as given", () => {
    expect(search({ currency: "ETB", price_min: 100000 })).toBe("?currency=ETB&price_min=100000");
    expect(search({ currency: "ETB", price_max: 500000 })).toBe("?currency=ETB&price_max=500000");
    expect(search({ currency: "USD", price_min: 0, price_max: 1_000_000_000_000 })).toBe(
      "?currency=USD&price_min=0&price_max=1000000000000",
    );
  });

  it("accepts equal bounds", () => {
    expect(search({ currency: "ETB", price_min: 5, price_max: 5 })).toBe("?currency=ETB&price_min=5&price_max=5");
  });

  it("sends -0 as 0", () => expect(search({ currency: "ETB", price_min: -0 })).toBe("?currency=ETB&price_min=0"));

  it("puts the price words after q and before sort, and sends nothing without them", () => {
    expect(search({ limit: 3, tags: ["cars"], languages: ["am"], q: "corolla", currency: "ETB", price_min: 1, sort: "price_asc", cursor: "c" })).toBe(
      "?limit=3&tag=cars&language=am&q=corolla&currency=ETB&price_min=1&sort=price_asc&cursor=c",
    );
    expect(search({ limit: 3, q: "x", sort: "newest" })).toBe("?limit=3&q=x&sort=newest");
    expect(search({})).toBe("");
  });

  it("treats undefined options as not given", () => {
    expect(search({ currency: undefined, price_min: undefined, price_max: undefined })).toBe("");
  });
});

describe("price options: refusing", () => {
  it.each([["etb"], ["Etb"], ["ET"], ["ETBB"], [""], [" ETB"], ["ÉTB"], [null], [5], [{}], [["ETB"]], [true]])(
    "refuses currency %p, naming currency",
    (currency) => expect(refused({ currency })).toMatchObject({ kind: "bad_query", fields: ["currency"] }),
  );

  const BAD_BOUNDS = [[1.5], [-1], [TOO_BIG], ["5"], [NaN], [Infinity], [Number.MAX_SAFE_INTEGER + 2], [null], [{}], [[1]], [true], [5n]] as unknown[][];

  it.each(BAD_BOUNDS)("refuses price_min %p, naming price_min", (price_min) =>
    expect(refused({ currency: "ETB", price_min })).toMatchObject({ kind: "bad_query", fields: ["price_min"] }));

  it.each(BAD_BOUNDS)("refuses price_max %p, naming price_max", (price_max) =>
    expect(refused({ currency: "ETB", price_max })).toMatchObject({ kind: "bad_query", fields: ["price_max"] }));

  it("refuses a bound without currency, naming the bound", () => {
    expect(refused({ price_min: 1 })).toMatchObject({ kind: "bad_query", fields: ["price_min"] });
    expect(refused({ price_max: 1 })).toMatchObject({ kind: "bad_query", fields: ["price_max"] });
    expect(refused({ price_min: 1, price_max: 2 })).toMatchObject({ fields: ["price_min"] });
  });

  it("names one field in the order currency, price_min, price_max", () => {
    expect(refused({ price_min: 1.5 })).toMatchObject({ fields: ["price_min"] });
    expect(refused({ currency: "etb", price_min: 1.5 })).toMatchObject({ fields: ["currency"] });
    expect(refused({ currency: "ETB", price_min: 1.5, price_max: -1 })).toMatchObject({ fields: ["price_min"] });
  });

  it("refuses price_min above price_max, naming price_min", () => {
    expect(refused({ currency: "ETB", price_min: 6, price_max: 5 })).toMatchObject({ kind: "bad_query", fields: ["price_min"] });
  });

  it("sends no request for a refusal", async () => {
    const { fn, calls } = fakeFetch(200, { items: [], next_cursor: null });
    const result = await fetchPage(target, { price_min: 1 }, { fetch: fn });
    expect(result).toMatchObject({ ok: false, error: { kind: "bad_query", fields: ["price_min"] } });
    expect(calls).toHaveLength(0);
  });
});

describe("price sorts", () => {
  it.each([["price_asc"], ["price_desc"]] as const)("sends %s with a currency", (sort) => {
    expect(search({ currency: "ETB", sort })).toBe(`?currency=ETB&sort=${sort}`);
  });

  it.each([["price_asc"], ["price_desc"]] as const)("refuses %s without a currency, naming currency", (sort) => {
    expect(refused({ sort })).toMatchObject({ kind: "bad_query", fields: ["currency"] });
  });

  it("sends currency with another sort as a filter", () => {
    expect(search({ currency: "ETB", sort: "newest" })).toBe("?currency=ETB&sort=newest");
  });

  it.each([["PRICE_ASC"], ["price"], ["price_asc "], [""]])("still refuses sort %p, naming sort", (sort) => {
    expect(refused({ currency: "ETB", sort })).toMatchObject({ kind: "bad_query", fields: ["sort"] });
  });

  it("names sort, not currency, for an unknown sort with no currency", () => {
    expect(refused({ sort: "cheapest" })).toMatchObject({ fields: ["sort"] });
  });
});

describe("price options: nothing throws", () => {
  const nasty = { toString() { throw new Error("no"); }, valueOf() { throw new Error("no"); } };
  const values = [nasty, Symbol("x"), 5n, [], [nasty], new Proxy({}, { get() { throw new Error("no"); } })];

  it.each(["currency", "price_min", "price_max"])("returns a result for odd %s values", async (name) => {
    for (const value of values) {
      const { fn } = fakeFetch(200, { items: [], next_cursor: null });
      const result = await fetchPage(target, { currency: "ETB", [name]: value } as never, { fetch: fn });
      expect(result.ok).toBe(false);
    }
  });
});

const priced = (price: unknown) => ({ items: [{ ...exampleItem, price }], next_cursor: null });
const read = (body: unknown) => {
  const r = parsePage(body);
  if (!("page" in r)) throw new Error(`expected a page, got: ${r.problem}`);
  return r.page.items;
};
const problem = (body: unknown) => {
  const r = parsePage(body);
  if (!("problem" in r)) throw new Error("expected a problem");
  return r.problem;
};

describe("item price: reading", () => {
  it("reads a price as both members", () => {
    expect(read(priced({ amount_minor: 150000, currency: "ETB" }))[0]?.price).toEqual({ amount_minor: 150000, currency: "ETB" });
  });

  it("reads 0 as free, and null as no price", () => {
    expect(read(priced({ amount_minor: 0, currency: "USD" }))[0]?.price).toEqual({ amount_minor: 0, currency: "USD" });
    expect(read(priced(null))[0]?.price).toBeNull();
  });

  it("reads the largest amount", () => {
    expect(read(priced({ amount_minor: 1_000_000_000_000, currency: "ETB" }))[0]?.price?.amount_minor).toBe(1_000_000_000_000);
  });

  it("reads an item with no price member as null", () => {
    const item: Record<string, unknown> = { ...exampleItem };
    delete item.price;
    expect(read({ items: [item], next_cursor: null })[0]?.price).toBeNull();
  });

  it("ignores a member besides the two, and keeps it out of the result", () => {
    const [item] = read(priced({ amount_minor: 5, currency: "ETB", kind: "fixed", __proto__: { x: 1 } }));
    expect(item?.price).toEqual({ amount_minor: 5, currency: "ETB" });
    expect(Object.keys(item?.price ?? {}).sort()).toEqual(["amount_minor", "currency"]);
  });

  it("copies the price so the service's object is not shared", () => {
    const raw = { amount_minor: 5, currency: "ETB" };
    expect(read(priced(raw))[0]?.price).not.toBe(raw);
  });

  it("reads -0 as 0", () => {
    expect(Object.is(read(priced({ amount_minor: -0, currency: "ETB" }))[0]?.price?.amount_minor, 0)).toBe(true);
  });
});

describe("item price: refusing the page", () => {
  const BAD: Array<[string, unknown]> = [
    ["a text amount", { amount_minor: "5", currency: "ETB" }],
    ["a fractional amount", { amount_minor: 1.5, currency: "ETB" }],
    ["a negative amount", { amount_minor: -1, currency: "ETB" }],
    ["a too large amount", { amount_minor: 1_000_000_000_001, currency: "ETB" }],
    ["an unsafe amount", { amount_minor: 2 ** 60, currency: "ETB" }],
    ["NaN as amount", { amount_minor: NaN, currency: "ETB" }],
    ["a null amount", { amount_minor: null, currency: "ETB" }],
    ["a missing amount", { currency: "ETB" }],
    ["a missing currency", { amount_minor: 5 }],
    ["a lower-case currency", { amount_minor: 5, currency: "etb" }],
    ["a two-letter currency", { amount_minor: 5, currency: "ET" }],
    ["a four-letter currency", { amount_minor: 5, currency: "ETBB" }],
    ["a non-text currency", { amount_minor: 5, currency: 5 }],
    ["an empty object", {}],
    ["a text price", "5"],
    ["a number price", 5],
    ["a boolean price", false],
    ["a list price", [5, "ETB"]],
  ];

  it.each(BAD)("refuses %s, naming price", (_label, price) => {
    expect(problem(priced(price))).toBe("item price is not null and not an amount_minor with a three-letter currency");
  });

  it("refuses the whole page for one bad price", () => {
    const body = { items: [{ ...exampleItem, id: "a", price: null }, { ...exampleItem, id: "b", price: { amount_minor: "x", currency: "ETB" } }], next_cursor: null };
    expect(problem(body)).toContain("price");
  });

  it("does not put the bad value in the message", () => {
    expect(problem(priced({ amount_minor: "SECRET", currency: "ETB" }))).not.toContain("SECRET");
  });

  it("reaches the caller as contract_mismatch", async () => {
    const { fn } = fakeFetch(200, priced({ amount_minor: 1.5, currency: "ETB" }));
    const result = await fetchPage(target, undefined, { fetch: fn });
    expect(result).toMatchObject({ ok: false, error: { kind: "contract_mismatch" } });
  });
});
