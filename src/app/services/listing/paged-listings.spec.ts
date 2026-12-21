import {Subject} from "rxjs";
import {PagedListings} from "./paged-listings";
import {ListingPage, ListingPageOptions} from "../../models/listing-page.model";
import {MarketplaceListing} from "../../models/marketplace-listing.model";

const item = (id: number) => ({id: String(id)} as unknown as MarketplaceListing);
const page = (ids: number[], nextCursor: string | null, hasMore: boolean): ListingPage =>
	({items: ids.map(item), nextCursor, hasMore});

describe("PagedListings", () => {
	let calls: ListingPageOptions[];
	let responses: Subject<ListingPage>[];
	let store: PagedListings;

	beforeEach(() => {
		calls = [];
		responses = [];
		store = new PagedListings(options => {
			calls.push(options);
			const s = new Subject<ListingPage>();
			responses.push(s);
			return s;
		});
	});

	it("loads the first page with limit 20 and no cursor", () => {
		store.loadFirst();
		expect(calls).toEqual([{limit: 20, cursor: null}]);
		expect(store.initialLoading()).toBeTrue();

		responses[0].next(page([1, 2], "c1", true));
		expect(store.items().map(i => i.id)).toEqual(["1", "2"]);
		expect(store.nextCursor()).toBe("c1");
		expect(store.loading()).toBeFalse();
	});

	it("appends the next page using the last cursor", () => {
		store.loadFirst();
		responses[0].next(page([1, 2], "c1", true));
		store.loadMore();
		expect(calls[1]).toEqual({limit: 20, cursor: "c1"});
		responses[1].next(page([3], "c2", true));
		expect(store.items().map(i => i.id)).toEqual(["1", "2", "3"]);
	});

	it("stops loading when hasMore is false", () => {
		store.loadFirst();
		responses[0].next(page([1], null, false));
		store.loadMore();
		expect(calls.length).toBe(1);
		expect(store.hasMore()).toBeFalse();
	});

	it("ignores loadMore while a request is in flight", () => {
		store.loadFirst();
		responses[0].next(page([1], "c1", true));
		store.loadMore();
		store.loadMore();
		store.loadMore();
		expect(calls.length).toBe(2);
	});

	it("reports empty state for an empty first page", () => {
		store.loadFirst();
		responses[0].next(page([], null, false));
		expect(store.isEmpty()).toBeTrue();
	});

	it("restarts from page 1 on reload and drops stale responses", () => {
		store.loadFirst();
		responses[0].next(page([1], "c1", true));
		store.loadMore();
		store.loadFirst();
		expect(calls[2]).toEqual({limit: 20, cursor: null});
		responses[1].next(page([99], "stale", true));
		responses[2].next(page([5], "c5", true));
		expect(store.items().map(i => i.id)).toEqual(["5"]);
		expect(store.nextCursor()).toBe("c5");
	});

	it("restarts from page 1 when the cursor is rejected with 400", () => {
		store.loadFirst();
		responses[0].next(page([1], "bad", true));
		store.loadMore();
		responses[1].error({status: 400});
		expect(calls[2]).toEqual({limit: 20, cursor: null});
	});

	it("exposes errors and allows retry", () => {
		store.loadFirst();
		responses[0].error({status: 500});
		expect(store.error()).toBeTruthy();
		expect(store.isEmpty()).toBeFalse();
		store.loadFirst();
		expect(store.error()).toBeNull();
	});
});
