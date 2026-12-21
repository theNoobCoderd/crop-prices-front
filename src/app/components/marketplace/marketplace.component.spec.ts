import { ComponentFixture, TestBed } from "@angular/core/testing";
import {of} from "rxjs";
import {provideHttpClient} from "@angular/common/http";
import {provideHttpClientTesting} from "@angular/common/http/testing";

import { MarketplaceComponent } from "./marketplace.component";
import {ListingService} from "../../services/listing/listing.service";

describe("MarketplaceComponent", () => {
	let component: MarketplaceComponent;
	let fixture: ComponentFixture<MarketplaceComponent>;
	let listingService: jasmine.SpyObj<ListingService>;

	beforeEach(async () => {
		listingService = jasmine.createSpyObj("ListingService", ["getAllListing"]);
		listingService.getAllListing.and.returnValue(of({items: [], nextCursor: null, hasMore: false}));

		await TestBed.configureTestingModule({
			imports: [MarketplaceComponent],
			providers: [
				provideHttpClient(),
				provideHttpClientTesting(),
				{provide: ListingService, useValue: listingService}
			]
		})
			.compileComponents();

		fixture = TestBed.createComponent(MarketplaceComponent);
		component = fixture.componentInstance;
		fixture.detectChanges();
	});

	it("should create", () => {
		expect(component).toBeTruthy();
	});

	it("loads the first page with limit 20 and shows the empty state", () => {
		expect(listingService.getAllListing).toHaveBeenCalledWith({limit: 20, cursor: null});
		expect(component.store.isEmpty()).toBeTrue();
	});
});
