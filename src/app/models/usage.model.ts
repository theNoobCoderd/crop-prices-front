export interface EndpointUsage {
	endpoint: string;
	hits: number;
	errors: number;
	totalMs: number;
	avgMs: number;
	uniqueUsers: number;
}

export interface UsageSummary {
	from: string;
	to: string;
	totalHits: number;
	endpoints: EndpointUsage[];
	unusedEndpoints: string[];
	dailyTotals: Record<string, number>;
}

export type UsageSeries = Record<string, number>;
