import {inject, Injectable} from "@angular/core";
import {HttpClient, HttpParams} from "@angular/common/http";
import {Observable} from "rxjs";
import {environment} from "../../../environments/environment";
import {UsageSeries, UsageSummary} from "../../models/usage.model";

@Injectable({
	providedIn: "root"
})
export class UsageApiService {
	private readonly http = inject(HttpClient);
	private readonly apiBase = environment.apiUrl + "/api/admin/usage";

	getSummary(days: number): Observable<UsageSummary> {
		const params = new HttpParams().set("days", days);
		return this.http.get<UsageSummary>(`${this.apiBase}/summary`, {params});
	}

	getSeries(endpoint: string, days: number): Observable<UsageSeries> {
		const url = `${this.apiBase}/series?endpoint=${encodeURIComponent(endpoint)}&days=${days}`;
		return this.http.get<UsageSeries>(url);
	}
}
