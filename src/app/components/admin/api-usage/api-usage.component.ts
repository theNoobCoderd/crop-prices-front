import {Component, computed, inject, OnInit, signal} from "@angular/core";
import {DecimalPipe} from "@angular/common";
import {HttpErrorResponse} from "@angular/common/http";
import {FormsModule} from "@angular/forms";
import {ChartConfiguration} from "chart.js";
import {BaseChartDirective} from "ng2-charts";
import {MatProgressSpinnerModule} from "@angular/material/progress-spinner";
import {UsageApiService} from "../../../services/usage/usage-api.service";
import {EndpointUsage, UsageSummary} from "../../../models/usage.model";

type SortKey = "endpoint" | "hits" | "errors" | "errorPct" | "avgMs" | "uniqueUsers";

export function errorPct(e: EndpointUsage): number {
	return e.hits > 0 ? (e.errors / e.hits) * 100 : 0;
}

export function usageErrorMessage(err: unknown): string {
	if (err instanceof HttpErrorResponse) {
		if (err.status === 401) {
			return "Your session is not authenticated. Please sign in again.";
		}
		if (err.status === 403) {
			return "Access denied: administrator role required to view API usage.";
		}
		if (err.status === 0) {
			return "Cannot reach the server.";
		}
	}
	return "Failed to load API usage data.";
}

@Component({
	selector: "app-api-usage",
	standalone: true,
	imports: [BaseChartDirective, FormsModule, DecimalPipe, MatProgressSpinnerModule],
	templateUrl: "./api-usage.component.html",
	styleUrl: "./api-usage.component.less"
})
export class ApiUsageComponent implements OnInit {
	private readonly api = inject(UsageApiService);

	readonly rangeOptions = [7, 30, 90];
	readonly days = signal(7);
	readonly loading = signal(false);
	readonly error = signal<string | null>(null);
	readonly summary = signal<UsageSummary | null>(null);

	readonly filter = signal("");
	readonly sortKey = signal<SortKey>("hits");
	readonly sortDir = signal<"asc" | "desc">("desc");

	readonly selected = signal<string | null>(null);
	readonly seriesLoading = signal(false);
	readonly seriesError = signal<string | null>(null);
	readonly series = signal<Record<string, number> | null>(null);

	readonly totalErrors = computed(() => (this.summary()?.endpoints ?? []).reduce((a, e) => a + e.errors, 0));
	readonly endpointHits = computed(() => (this.summary()?.endpoints ?? []).reduce((a, e) => a + e.hits, 0));
	readonly errorRate = computed(() => this.endpointHits() > 0 ? (this.totalErrors() / this.endpointHits()) * 100 : 0);

	readonly rows = computed(() => {
		const text = this.filter().trim().toLowerCase();
		const key = this.sortKey();
		const dir = this.sortDir() === "asc" ? 1 : -1;
		const list = (this.summary()?.endpoints ?? []).filter(e => !text || e.endpoint.toLowerCase().includes(text));
		const value = (e: EndpointUsage) => key === "errorPct" ? errorPct(e) : e[key];
		return [...list].sort((a, b) => {
			const x = value(a), y = value(b);
			return (typeof x === "string" ? x.localeCompare(y as string) : (x as number) - (y as number)) * dir;
		});
	});

	readonly lineChart = computed<ChartConfiguration<"line">["data"]>(() => {
		const totals = this.summary()?.dailyTotals ?? {};
		const labels = Object.keys(totals).sort();
		return {
			labels,
			datasets: [{data: labels.map(l => totals[l]), label: "Total hits", fill: true, tension: 0.3}]
		};
	});

	readonly barChart = computed<ChartConfiguration<"bar">["data"]>(() => {
		const top = [...(this.summary()?.endpoints ?? [])].sort((a, b) => b.hits - a.hits).slice(0, 10);
		return {
			labels: top.map(e => e.endpoint),
			datasets: [{data: top.map(e => e.hits), label: "Hits"}]
		};
	});

	readonly seriesChart = computed<ChartConfiguration<"bar">["data"] | null>(() => {
		const s = this.series();
		if (!s) {
			return null;
		}
		const labels = Object.keys(s).sort();
		return {labels, datasets: [{data: labels.map(l => s[l]), label: this.selected() ?? "Hits"}]};
	});

	readonly lineOptions: ChartConfiguration<"line">["options"] = {responsive: true, maintainAspectRatio: false};
	readonly barOptions: ChartConfiguration<"bar">["options"] = {
		responsive: true,
		maintainAspectRatio: false,
		indexAxis: "y"
	};
	readonly seriesOptions: ChartConfiguration<"bar">["options"] = {responsive: true, maintainAspectRatio: false};

	ngOnInit(): void {
		this.load();
	}

	setDays(days: number): void {
		this.days.set(Number(days));
		this.load();
	}

	load(): void {
		this.loading.set(true);
		this.error.set(null);
		this.api.getSummary(this.days()).subscribe({
			next: s => {
				this.summary.set(s);
				this.loading.set(false);
				const sel = this.selected();
				if (sel) {
					this.loadSeries(sel);
				}
			},
			error: err => {
				this.summary.set(null);
				this.error.set(usageErrorMessage(err));
				this.loading.set(false);
			}
		});
	}

	sortBy(key: SortKey): void {
		if (this.sortKey() === key) {
			this.sortDir.update(d => d === "asc" ? "desc" : "asc");
		} else {
			this.sortKey.set(key);
			this.sortDir.set(key === "endpoint" ? "asc" : "desc");
		}
	}

	sortIndicator(key: SortKey): string {
		return this.sortKey() === key ? (this.sortDir() === "asc" ? "▲" : "▼") : "";
	}

	pct(e: EndpointUsage): number {
		return errorPct(e);
	}

	selectEndpoint(endpoint: string): void {
		this.selected.set(endpoint);
		this.loadSeries(endpoint);
	}

	private loadSeries(endpoint: string): void {
		this.seriesLoading.set(true);
		this.seriesError.set(null);
		this.api.getSeries(endpoint, this.days()).subscribe({
			next: s => {
				if (this.selected() === endpoint) {
					this.series.set(s);
					this.seriesLoading.set(false);
				}
			},
			error: err => {
				if (this.selected() === endpoint) {
					this.series.set(null);
					this.seriesError.set(usageErrorMessage(err));
					this.seriesLoading.set(false);
				}
			}
		});
	}
}
