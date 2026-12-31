import { badQuery, invalidTarget } from "./errors";
import { isRecord } from "./guards";
import { isAmount, isCurrency } from "./price";
import type { DeliveryError, Query, Target } from "./types";

const MAX_LIST_VALUES = 50;
const MAX_TAG_GROUPS = 5;
const MIN_LIMIT = 1;
const MAX_LIMIT = 50;
const MAX_CURSOR = 512;
const MAX_SEARCH_TEXT = 100;
const TAG = /^[a-z0-9_:-]{1,64}$/;

export type Built = { url: string } | { error: DeliveryError };

function nonEmptyText(value: unknown): value is string {
  return typeof value === "string" && value.length > 0;
}

// "." and ".." would be folded into the path by the URL parser, even when encoded.
function usableId(value: unknown): value is string {
  return nonEmptyText(value) && value !== "." && value !== "..";
}

function encodeId(id: string): string {
  return encodeURIComponent(id);
}

function checkList(
  values: unknown,
  param: string,
  accept: (v: string) => boolean,
): { value?: string } | { error: DeliveryError } {
  if (values === undefined) return {};
  const problem = { error: badQuery({ fields: [param] }) };
  if (!Array.isArray(values) || values.length > MAX_LIST_VALUES) return problem;
  for (const v of values) {
    if (typeof v !== "string" || !accept(v)) return problem;
  }
  return values.length === 0 ? {} : { value: values.join(",") };
}

/**
 * The `tag` values to send, one per group: a list of text is one group (as before), a list of lists is one
 * group each. Empty groups are left out and only the rest count toward the limit (spec 011, R3). Reading
 * the caller's value can throw (a getter, a proxy), which is a bad value, never a throw.
 */
function checkTags(tags: unknown): { values: string[] } | { error: DeliveryError } {
  const problem = { error: badQuery({ fields: ["tag"] }) };
  if (tags === undefined) return { values: [] };
  try {
    if (!Array.isArray(tags)) return problem;
    // Indexed, not `every`: a hole in a sparse list is a bad value, not an empty group.
    let lists = 0;
    for (let i = 0; i < tags.length; i += 1) if (Array.isArray(tags[i])) lists += 1;
    if (lists > 0) {
      // A million empty groups still cost a million reads; nothing legitimate is this long.
      if (tags.length > MAX_LIST_VALUES) return problem;
      const values: string[] = [];
      for (let i = 0; i < tags.length; i += 1) {
        const group: unknown = tags[i];
        if (!Array.isArray(group)) return problem;
        const checked = checkList(group, "tag", (v) => TAG.test(v));
        if ("error" in checked) return problem;
        if (checked.value !== undefined) values.push(checked.value);
      }
      return values.length > MAX_TAG_GROUPS ? problem : { values };
    }
    const checked = checkList(tags, "tag", (v) => TAG.test(v));
    if ("error" in checked) return problem;
    return { values: checked.value === undefined ? [] : [checked.value] };
  } catch {
    return problem;
  }
}

/** What a search text is checked for: text, and no more characters than the service takes. The service judges the words. */
function checkSearch(text: unknown): { value?: string } | { error: DeliveryError } {
  if (text === undefined) return {};
  if (typeof text !== "string" || [...text.trim()].length > MAX_SEARCH_TEXT) return { error: badQuery({ fields: ["q"] }) };
  // A search box left empty means no search, as an empty cursor or list does.
  return text.trim() === "" ? {} : { value: text };
}

// The orders the service accepts (content-api spec 020). Compared with `===`, never converted to text, so
// no value a caller passes can throw here.
const SORTS = ["popular", "newest", "oldest", "price_asc", "price_desc"] as const;
const PRICE_SORTS: readonly string[] = ["price_asc", "price_desc"];

/** An empty sort is not "not given" (unlike `q`): the service refuses it too, so it is a mistake to report. */
function checkSort(value: unknown): { value?: string } | { error: DeliveryError } {
  if (value === undefined) return {};
  const known = SORTS.find((name) => name === value);
  return known === undefined ? { error: badQuery({ fields: ["sort"] }) } : { value: known };
}

/**
 * The price words to send, in the order currency, price_min, price_max (spec 013). The first problem found
 * is the one reported, as one field: a bad value names itself, then a bound without a currency names the
 * bound, then a minimum above the maximum names `price_min`. An empty currency is a mistake, not "not given".
 */
function checkPrice(q: Query): { pairs: Array<[string, string]>; currency?: string } | { error: DeliveryError } {
  const { currency, price_min: min, price_max: max } = q;
  const bad = (name: string) => ({ error: badQuery({ fields: [name] }) });
  if (currency !== undefined && !isCurrency(currency)) return bad("currency");
  if (min !== undefined && !isAmount(min)) return bad("price_min");
  if (max !== undefined && !isAmount(max)) return bad("price_max");
  if (currency === undefined && min !== undefined) return bad("price_min");
  if (currency === undefined && max !== undefined) return bad("price_max");
  if (min !== undefined && max !== undefined && min > max) return bad("price_min");

  const pairs: Array<[string, string]> = [];
  if (currency !== undefined) pairs.push(["currency", currency]);
  // `-0` is sent as 0.
  if (min !== undefined) pairs.push(["price_min", String(min === 0 ? 0 : min)]);
  if (max !== undefined) pairs.push(["price_max", String(max === 0 ? 0 : max)]);
  return { pairs, currency };
}

export type Base = { origin: string; prefix: string; platformId: string } | { error: DeliveryError };

/**
 * Checks the service address and the platform id of a target, in that order, and gives the address
 * split for building paths on it. Both the delivery request and the events request start from it.
 */
export function checkBase(target: unknown): Base {
  if (!isRecord(target)) return { error: invalidTarget("target") };

  let base: URL;
  try {
    if (!nonEmptyText(target.baseUrl)) throw new Error("not text");
    base = new URL(target.baseUrl);
  } catch {
    return { error: invalidTarget("baseUrl") };
  }
  if (base.protocol !== "http:" && base.protocol !== "https:") return { error: invalidTarget("baseUrl") };
  // A query or fragment would be dropped silently; say so instead.
  if (base.search !== "" || base.hash !== "") return { error: invalidTarget("baseUrl") };
  if (!usableId(target.platformId)) return { error: invalidTarget("platformId") };
  return { origin: base.origin, prefix: base.pathname.replace(/\/+$/, ""), platformId: target.platformId };
}

/** Checks the target and query and builds the request address, or says what is wrong. */
export function buildRequestUrl(target: Target, query?: Query): Built {
  const checked = checkBase(target);
  if ("error" in checked) return checked;
  if (!usableId(target.placementId)) return { error: invalidTarget("placementId") };

  if (query !== undefined && !isRecord(query)) return { error: badQuery() };
  const q: Query = query ?? {};
  const params = new URLSearchParams();

  if (q.limit !== undefined) {
    if (typeof q.limit !== "number" || !Number.isInteger(q.limit) || q.limit < MIN_LIMIT || q.limit > MAX_LIMIT) {
      return { error: badQuery({ fields: ["limit"] }) };
    }
    params.set("limit", String(q.limit));
  }

  const tags = checkTags(q.tags);
  if ("error" in tags) return tags;
  for (const group of tags.values) params.append("tag", group);

  const languages = checkList(q.languages, "language", (v) => v.length >= 1 && v.length <= 16 && !v.includes(","));
  if ("error" in languages) return languages;
  if (languages.value !== undefined) params.set("language", languages.value);

  const words = checkSearch(q.q);
  if ("error" in words) return words;
  if (words.value !== undefined) params.set("q", words.value);

  const price = checkPrice(q);
  if ("error" in price) return price;
  for (const [name, value] of price.pairs) params.set(name, value);

  const order = checkSort(q.sort);
  if ("error" in order) return order;
  // A price sort is ordered inside one currency; the service refuses it without one, so no request is sent.
  if (order.value !== undefined && PRICE_SORTS.includes(order.value) && price.currency === undefined) {
    return { error: badQuery({ fields: ["currency"] }) };
  }
  if (order.value !== undefined) params.set("sort", order.value);

  if (q.cursor !== undefined) {
    if (typeof q.cursor !== "string" || q.cursor.length > MAX_CURSOR) return { error: badQuery({ fields: ["cursor"] }) };
    if (q.cursor.length > 0) params.set("cursor", q.cursor);
  }

  const url = new URL(
    `${checked.origin}${checked.prefix}/api/v1/delivery/${encodeId(checked.platformId)}/${encodeId(target.placementId)}`,
  );
  const search = params.toString();
  return { url: search === "" ? url.href : `${url.href}?${search}` };
}
