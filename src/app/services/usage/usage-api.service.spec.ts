import {TestBed} from "@angular/core/testing";
import {provideHttpClient} from "@angular/common/http";
import {HttpTestingController, provideHttpClientTesting} from "@angular/common/http/testing";
import {UsageApiService} from "./usage-api.service";

describe("UsageApiService", () => {
	let service: UsageApiService;
	let http: HttpTestingController;

	beforeEach(() => {
		TestBed.configureTestingModule({providers: [provideHttpClient(), provideHttpClientTesting()]});
		service = TestBed.inject(UsageApiService);
		http = TestBed.inject(HttpTestingController);
	});

	afterEach(() => http.verify());

	it("requests summary with days", () => {
		service.getSummary(30).subscribe();
		const req = http.expectOne(r => r.url.endsWith("/api/admin/usage/summary"));
		expect(req.request.params.get("days")).toBe("30");
		req.flush({});
	});

	it("url-encodes the endpoint for series", () => {
		service.getSeries("GET /api/v1/listing/{id}", 7).subscribe();
		const req = http.expectOne(r => r.urlWithParams.includes("endpoint=GET%20%2Fapi%2Fv1%2Flisting%2F%7Bid%7D&days=7"));
		req.flush({});
	});
});
