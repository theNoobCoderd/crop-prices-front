import {Component, inject, OnDestroy, OnInit} from "@angular/core";
import {MarketplaceItemComponent} from "./marketplace-item/marketplace-item.component";
import {MARKETPLACE_LISTING} from "../../../assets/mocks/mock-data";
import {MarketplaceListing} from "../../models/marketplace-listing.model";
import {AddCropComponent} from "./add-crop/add-crop.component";
import {ListingService} from "../../services/listing/listing.service";
import {PagedListings} from "../../services/listing/paged-listings";
import {NgxSkeletonLoaderModule} from "ngx-skeleton-loader";
import {InfiniteScrollSentinelDirective} from "../lib/infinite-scroll/infinite-scroll-sentinel.directive";

@Component({
    selector: "app-marketplace",
	imports: [
		MarketplaceItemComponent,
		AddCropComponent,
		NgxSkeletonLoaderModule,
		InfiniteScrollSentinelDirective,
	],
    templateUrl: "./marketplace.component.html",
    styleUrl: "./marketplace.component.less"
})
export class MarketplaceComponent implements OnInit, OnDestroy {

	private _listingService = inject(ListingService);
	store = new PagedListings(options => this._listingService.getAllListing(options));

	ngOnInit(): void {
		this.store.loadFirst();
	}

	ngOnDestroy(): void {
		this.store.destroy();
	}

	mockMarketPlaceItems: MarketplaceListing[] = MARKETPLACE_LISTING
}
