import { baseApi } from "@/services/baseApi";
import type { Page, WeeklyInterval } from "./pharmacyApi";
import type { SpecialHours } from "./myPharmacyApi";
export interface PublicPharmacy {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  logoUrl?: string | null;
  coverUrl?: string | null;
  lat: number | null;
  lng: number | null;
  distanceKm?: number | null;
  weeklyHours: WeeklyInterval[];
  open24Hours: boolean;
  isOpen: boolean;
  onDuty: boolean;
}
export interface PublicPharmacyDetail extends PublicPharmacy {
  productsCount: number;
  specialHours?: SpecialHours[];
  description?: string | null;
  commercialEmail?: string | null;
  whatsapp?: string | null;
  website?: string | null;
}
export type PublicScheduleInterval = { opensAt: string; closesAt: string };
export type PublicScheduleDay = {
  date: string;
  special: boolean;
  intervals: PublicScheduleInterval[];
  dutyIntervals: PublicScheduleInterval[];
};
export type PublicScheduleMonth = {
  year: number;
  month: number;
  today: string;
  dutyCalendarConfigured: boolean;
  previousDutyCalendarConfigured: boolean;
  days: PublicScheduleDay[];
};
export interface PublicPharmacySearch {
  search?: string;
  openNow?: boolean;
  lat?: number;
  lng?: number;
  radiusKm?: number;
  orderBy?: "name" | "distance";
  order?: "ASC" | "DESC";
  page?: number;
  limit?: number;
}
export type PublicPharmaciesResponse = Page<PublicPharmacy>;
export const publicPharmacyApi = baseApi
  .enhanceEndpoints({ addTagTypes: ["Pharmacy", "Catalog"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getPublicPharmacies: builder.query<
        PublicPharmaciesResponse,
        PublicPharmacySearch | void
      >({
        query: (params) => ({
          url: "/public/pharmacies",
          params: params || undefined,
        }),
        providesTags: ["Pharmacy"],
      }),
      getPublicPharmacySchedule: builder.query<
        PublicScheduleMonth,
        { id: string; year: number; month: number }
      >({
        query: ({ id, year, month }) => ({
          url: `/public/pharmacies/${encodeURIComponent(id)}/schedule`,
          params: { year, month },
        }),
        providesTags: ["Pharmacy"],
      }),
      getPublicPharmacy: builder.query<PublicPharmacyDetail, string>({
        query: (id) => `/public/pharmacies/${encodeURIComponent(id)}`,
        providesTags: ["Pharmacy", "Catalog"],
      }),
    }),
  });
export const {
  useGetPublicPharmaciesQuery,
  useLazyGetPublicPharmaciesQuery,
  useGetPublicPharmacyQuery,
  useLazyGetPublicPharmacyQuery,
  useGetPublicPharmacyScheduleQuery,
} = publicPharmacyApi;
