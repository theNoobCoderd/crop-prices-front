import {MarketplaceListing} from "./marketplace-listing.model";

export interface ListingPage {
	items: MarketplaceListing[];
	nextCursor: string | null;
	hasMore: boolean;
}

export interface ListingPageOptions {
	limit?: number;
	cursor?: string | null;
}
