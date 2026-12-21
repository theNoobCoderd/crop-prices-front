import {computed, signal} from "@angular/core";
import {Observable, Subscription} from "rxjs";
import {MarketplaceListing} from "../../models/marketplace-listing.model";
import {ListingPage, ListingPageOptions} from "../../models/listing-page.model";

export const DEFAULT_PAGE_SIZE = 7;

export class PagedListings {
	readonly items = signal<MarketplaceListing[]>([]);
	readonly nextCursor = signal<string | null>(null);
	readonly hasMore = signal(true);
	readonly loading = signal(false);
	readonly error = signal<unknown>(null);
	readonly loadedOnce = signal(false);

	readonly initialLoading = computed(() => this.loading() && this.items().length === 0);
	readonly isEmpty = computed(() => this.loadedOnce() && !this.loading() && this.items().length === 0 && !this.error());

	private _sub: Subscription | undefined;

	constructor(
		private _fetch: (options: ListingPageOptions) => Observable<ListingPage>,
		private _pageSize = DEFAULT_PAGE_SIZE
	) {}

	reset(): void {
		this._sub?.unsubscribe();
		this._sub = undefined;
		this.items.set([]);
		this.nextCursor.set(null);
		this.hasMore.set(true);
		this.loading.set(false);
		this.error.set(null);
		this.loadedOnce.set(false);
	}

	loadFirst(): void {
		this.reset();
		this._load(null);
	}

	loadMore(): void {
		if (this.loading() || !this.hasMore()) {
			return;
		}
		this._load(this.nextCursor());
	}

	destroy(): void {
		this._sub?.unsubscribe();
		this._sub = undefined;
	}

	private _load(cursor: string | null): void {
		this.loading.set(true);
		this.error.set(null);
		this._sub = this._fetch({limit: this._pageSize, cursor}).subscribe({
			next: page => {
				this.items.update(current => [...current, ...page.items]);
				this.nextCursor.set(page.nextCursor);
				this.hasMore.set(page.hasMore && !!page.nextCursor);
				this.loadedOnce.set(true);
				this.loading.set(false);
			},
			error: err => {
				this.loading.set(false);
				if (cursor && err?.status === 400) {
					this.loadFirst();
					return;
				}
				this.error.set(err ?? true);
				this.loadedOnce.set(true);
			}
		});
	}
}
