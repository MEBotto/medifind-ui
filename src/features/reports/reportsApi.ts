import { baseApi, type RequestSessionOwner } from "@/services/baseApi";
import type { PharmacyReport, ReportPeriod } from "./reportTypes";

type ReportInput = ReportPeriod & {
  owner: RequestSessionOwner;
  pharmacyId: string;
};
export const reportsApi = baseApi
  .enhanceEndpoints({ addTagTypes: ["PharmacyOrders", "Inventory"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getPharmacyReport: builder.query<PharmacyReport, ReportInput>({
        query: ({ owner, pharmacyId, ...params }) => ({
          url: `/reports/pharmacy/${encodeURIComponent(pharmacyId)}`,
          params,
          sessionOwner: owner,
          cache: "no-store",
        }),
        transformResponse: (response: { data: PharmacyReport }) =>
          response.data,
        providesTags: ["PharmacyOrders", "Inventory"],
        keepUnusedDataFor: 0,
      }),
    }),
  });
export const { useGetPharmacyReportQuery } = reportsApi;
