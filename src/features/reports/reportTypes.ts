export type ReportGroup = "day" | "week" | "month";
export type ReportPeriod = {
  dateFrom: string;
  dateTo: string;
  groupBy: ReportGroup;
};
export type ReportSummary = {
  total: number;
  pending: number;
  preparing: number;
  ready: number;
  delivered: number;
  cancelled: number;
  estimatedKnownSubtotal: string | null;
  ordersWithUnknownPrice: number;
  ordersWithoutEstimate: number;
};
export type ReportSeries = Pick<
  ReportSummary,
  "total" | "pending" | "preparing" | "ready" | "delivered" | "cancelled"
> & { date: string };
export type PharmacyReport = {
  period: ReportPeriod;
  previousPeriod: Omit<ReportPeriod, "groupBy">;
  generatedAt: string;
  current: ReportSummary;
  previous: ReportSummary;
  series: ReportSeries[];
  products: {
    listingId: string | null;
    name: string;
    units: number;
    orders: number;
  }[];
  inventory: {
    active: number;
    inactive: number;
    available: number;
    low: number;
    out: number;
    units: number;
  };
  movements: {
    kind: string;
    count: number;
    incoming: number;
    outgoing: number;
  }[];
  preparation: { averageMinutes: number | null; samples: number };
};
