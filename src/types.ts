/** Where to read from: the service's base address and the two ids a platform was given. */
export interface Target {
  baseUrl: string;
  platformId: string;
  placementId: string;
}

/** Optional narrowing of one fetch. Only values that are given are sent. */
export interface Query {
  /** Whole number 1 to 50. */
  limit?: number;
  /**
   * Tags to narrow by. One list (`["cars", "for_sale"]`) matches items with any of them. A list of lists
   * (`[["place:none", "place:city:x"], ["cars"]]`) is one group each: an item must match at least one tag of
   * every group. At most 5 non-empty groups of 50 tags; empty groups are left out and not counted, but the list holds at most 50 entries. Anything else, a mix of text
   * and lists included, is a `bad_query` error naming `tag`, with no request. A cursor belongs to the groups in
   * the order sent, so pass the same ones with it; the SDK keeps none.
   */
  tags?: string[] | string[][];
  languages?: string[];
  /** A `nextCursor` of an earlier page of the same placement and filters; passed through unchanged. */
  cursor?: string;
  /**
   * Words to search for. Text of at most 100 characters after trimming (characters, not bytes); empty or
   * only spaces means no search. The service decides matching and order, so pass the same `q` with a
   * `cursor`: a cursor belongs to the search it came from.
   */
  q?: string;
  /**
   * The order of the page: `popular`, `newest`, `oldest`, `price_asc` or `price_desc`, in lower case; the
   * two price sorts order by price, then newest, inside one `currency` (required, else a `bad_query` error
   * naming `currency`) and return only items priced in it. Anything else (an empty text included) is a `bad_query` error naming `sort`, with no request. Without it the service keeps its own
   * order (newest first, best match first with `q`) and the SDK adds none. A cursor belongs to the order and
   * the `q` that made it, so pass the same ones with it. With `q` and a `sort` only the matches come back,
   * in that order. A `popular` list is ranked as of its first page, and a change in an item's view count
   * between two pages can repeat or skip an item.
   */
  sort?: "popular" | "newest" | "oldest" | "price_asc" | "price_desc";
  /**
   * Only items priced in this currency: exactly three capital letters (`"ETB"`); anything else, an empty
   * text included, is a `bad_query` error naming `currency`, with no request. The SDK holds no list of
   * currencies and never converts. Needed by `price_min`, `price_max` and the two price sorts. The service
   * reserves these three names: a service that has not taken content-api spec 053 ignores them (items
   * come back unfiltered) and answers a price sort with `422` naming `sort`. A cursor belongs to the sort,
   * the currency and the range that made it, so pass the same ones with it; the SDK keeps none.
   */
  currency?: string;
  /**
   * The lowest price to return, inclusive, in the smallest unit of `currency` (santim, cent): a whole
   * number of 0 to 1,000,000,000,000. Needs `currency` and must not exceed `price_max`; otherwise a
   * `bad_query` error naming it (`price_min`), with no request. A cursor belongs to the range that made it.
   */
  price_min?: number;
  /** The highest price to return, inclusive; the same rules as `price_min`, naming `price_max`, and a cursor belongs to the range that made it. */
  price_max?: number;
}

export interface Options {
  /** Performs the request. Defaults to the environment's `fetch`. */
  fetch?: typeof fetch;
  /** Cancels the request. Build timeouts with `AbortSignal.timeout(ms)`. */
  signal?: AbortSignal;
}

export interface Image {
  url: string;
}

/**
 * An item's price: a whole number of the currency's smallest unit (`150000` santim is 1,500.00 birr; `0`
 * is free) and the currency's three capital letters. The SDK passes both on as sent: it never converts,
 * rounds or formats money, and the platform decides how to show it.
 */
export interface Price {
  amount_minor: number;
  currency: string;
}

/** One item as the service delivers it. All text is untrusted. */
export interface Item {
  id: string;
  platform: string;
  title: string;
  description: string;
  language: string;
  tags: string[];
  images: Image[];
  created_at: string;
  url: string | null;
  /**
   * How many times the service has stored a view of this item, from every platform that reported one (not
   * only yours): a whole number of 0 or more, `0` when none. It is raw: a visitor who refreshes ten times can
   * add ten, so it is not a count of people and not for billing, and the service may make the rule stricter
   * later. The SDK passes it on as the service sent it and never formats or sums it. A page whose item has
   * no valid `view_count` is refused as `contract_mismatch`.
   */
  view_count: number;
  /**
   * What the item costs, or `null` when it has no price (an item with no price at all, or one from a
   * service that does not send prices yet). `0` is free, which is not the same as `null`. A price that is
   * present but not valid refuses the whole page as `contract_mismatch`; a member besides the two is ignored.
   */
  price: Price | null;
}

export interface Page {
  items: Item[];
  nextCursor: string | null;
}

export type ErrorKind =
  | "unknown_placement"
  | "origin_not_allowed"
  | "bad_query"
  | "unavailable"
  | "network"
  | "contract_mismatch"
  | "invalid_target";

export interface DeliveryError {
  kind: ErrorKind;
  /** Written by the SDK, never taken from the service. */
  message: string;
  status?: number;
  fields?: string[];
  /** Set on a `network` error when the caller's signal cancelled the request. */
  aborted?: true;
  /** The service's own error text, plain, for debugging only. */
  serviceMessage?: string;
  cause?: unknown;
}

export type Result = { ok: true; page: Page } | { ok: false; error: DeliveryError };

/** Where events go: the service's base address and the platform id. A fetch target is accepted too. */
export interface ReportTarget {
  baseUrl: string;
  platformId: string;
}

/** Optional facts about one reported view or click. Each is sent as given when it is valid. */
export interface ViewOptions {
  /** The placement the item was read through: 3 to 40 characters of a-z, 0-9 and -. */
  placementId?: string;
  /** Opaque text naming who or what saw it, 1 to 128 characters. The SDK makes none and stores none. */
  actorRef?: string;
  /** The visit the event belongs to, chosen by the platform: 1 to 128 characters of text with no NUL. The SDK makes none and stores none. */
  sessionId?: string;
  /** This event's key, chosen by the platform: 1 to 128 characters of A-Z, a-z, 0-9 and _ . : - (no slash). The SDK makes none and keeps none. */
  eventId?: string;
}

/**
 * What a reported view or click is about: an item of content-api (its `id`, as `fetchPage` returns it) or
 * something the platform keeps itself, named by an `externalRef` it chose (1 to 128 characters of
 * `A-Za-z0-9_.:/-`, public identifiers only). Exactly one of the two.
 */
export type ReportedItem = { id: string; externalRef?: never } | { externalRef: string; id?: never };
