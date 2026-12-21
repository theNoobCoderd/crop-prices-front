import { Injectable } from "@angular/core";
import {environment} from "../../../environments/environment";
import { HttpClient, HttpParams } from "@angular/common/http";
import {Observable} from "rxjs";
import {MarketplaceListing} from "../../models/marketplace-listing.model";
import {ListingPage, ListingPageOptions} from "../../models/listing-page.model";

@Injectable({
	providedIn: "root"
})
export class ListingService {
	private apiUrl = environment.apiUrl + "/api/v1/listing";

	constructor(private _http: HttpClient) { }

	getAllListing(options?: ListingPageOptions): Observable<ListingPage> {
		return this._http.get<ListingPage>(`${this.apiUrl}/free`, {params: this._params(options)});
	}

	createListing(listing: MarketplaceListing): Observable<boolean> {
		const url = `${this.apiUrl}/create`;
		return this._http.post<boolean>(url, listing);
	}

	modifyListing(listing: MarketplaceListing): Observable<boolean> {
		const url = `${this.apiUrl}/modify`;
		return this._http.post<boolean>(url, listing);
	}

	getListingsByUserId(userId: string, options?: ListingPageOptions): Observable<ListingPage> {
		return this._http.get<ListingPage>(`${this.apiUrl}/user/${userId}`, {params: this._params(options)});
	}

	getActiveListingsByUserId(userId: string, options?: ListingPageOptions): Observable<ListingPage> {
		return this._http.get<ListingPage>(`${this.apiUrl}/active/user/${userId}`, {params: this._params(options)});
	}

	private _params(options?: ListingPageOptions): HttpParams {
		let params = new HttpParams();
		if (options?.limit !== undefined) {
			params = params.set("limit", options.limit);
		}
		if (options?.cursor) {
			params = params.set("cursor", options.cursor);
		}
		return params;
	}
}
