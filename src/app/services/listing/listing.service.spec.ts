import { TestBed } from "@angular/core/testing";
import {provideHttpClient} from "@angular/common/http";
import {HttpTestingController, provideHttpClientTesting} from "@angular/common/http/testing";

import { ListingService } from "./listing.service";
import {ListingPage} from "../../models/listing-page.model";

describe("ListingService", () => {
	let service: ListingService;
	let http: HttpTestingController;
	const page: ListingPage = {items: [], nextCursor: null, hasMore: false};

	beforeEach(() => {
		TestBed.configureTestingModule({providers: [provideHttpClient(), provideHttpClientTesting()]});
		service = TestBed.inject(ListingService);
		http = TestBed.inject(HttpTestingController);
	});

	afterEach(() => http.verify());

	it("should be created", () => {
		expect(service).toBeTruthy();
	});

	it("sends limit and cursor to /free", () => {
		service.getAllListing({limit: 20, cursor: "abc"}).subscribe(res => expect(res).toEqual(page));
		const req = http.expectOne(r => r.url.endsWith("/api/v1/listing/free"));
		expect(req.request.params.get("limit")).toBe("20");
		expect(req.request.params.get("cursor")).toBe("abc");
		req.flush(page);
	});

	it("omits params when not provided", () => {
		service.getAllListing().subscribe();
		const req = http.expectOne(r => r.url.endsWith("/api/v1/listing/free"));
		expect(req.request.params.keys().length).toBe(0);
		req.flush(page);
	});

	it("pages user and active user listings", () => {
		service.getListingsByUserId("u1", {limit: 5}).subscribe();
		service.getActiveListingsByUserId("u1", {cursor: "x"}).subscribe();
		const all = http.expectOne(r => r.url.endsWith("/api/v1/listing/user/u1"));
		const active = http.expectOne(r => r.url.endsWith("/api/v1/listing/active/user/u1"));
		expect(all.request.params.get("limit")).toBe("5");
		expect(active.request.params.get("cursor")).toBe("x");
		all.flush(page);
		active.flush(page);
	});
});
