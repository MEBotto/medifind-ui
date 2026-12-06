import { baseApi, type RequestSessionOwner } from "@/services/baseApi";
import type { WeeklyInterval } from "./pharmacyApi";
export type PharmacyOwner = RequestSessionOwner & {
  pharmacyId: string;
};
export type CommercialFields = {
  name: string;
  description: string | null;
  phone: string | null;
  commercialEmail: string | null;
  whatsapp: string | null;
  website: string | null;
};
export type PharmacyCommercial = CommercialFields & {
  id: string;
  logoUrl: string | null;
  coverUrl: string | null;
  address: string | null;
  lat: number | null;
  lng: number | null;
  weeklyHours: WeeklyInterval[];
  open24Hours: boolean;
  shiftCode: string | null;
};
export type PharmacyImageSlot = "logo" | "cover";
const path = (owner: PharmacyOwner) =>
  `/pharmacys/${encodeURIComponent(owner.pharmacyId)}`;
const sessionOwner = ({
  userId,
  generation,
}: PharmacyOwner): RequestSessionOwner => ({
  userId,
  generation,
  role: "PHARMACIST",
});
export const myPharmacyApi = baseApi
  .enhanceEndpoints({ addTagTypes: ["Pharmacy", "Catalog", "MyPharmacy"] })
  .injectEndpoints({
    endpoints: (builder) => ({
      getMyPharmacyCommercial: builder.query<PharmacyCommercial, PharmacyOwner>(
        {
          query: (owner) => ({
            url: path(owner) + "/commercial",
            sessionOwner: sessionOwner(owner),
            cache: "no-store",
          }),
          providesTags: (_result, _error, owner) => [
            { type: "MyPharmacy", id: owner.pharmacyId },
          ],
          keepUnusedDataFor: 0,
        },
      ),
      updateMyPharmacyCommercial: builder.mutation<
        PharmacyCommercial,
        {
          owner: PharmacyOwner;
          body: Partial<CommercialFields>;
        }
      >({
        query: ({ owner, body }) => ({
          url: path(owner) + "/commercial",
          method: "PATCH",
          body,
          sessionOwner: sessionOwner(owner),
        }),
        invalidatesTags: (_result, _error, { owner }) => [
          { type: "MyPharmacy", id: owner.pharmacyId },
          "Pharmacy",
          "Catalog",
        ],
      }),
      setMyPharmacyImage: builder.mutation<
        {
          logoUrl?: string | null;
          coverUrl?: string | null;
        },
        {
          owner: PharmacyOwner;
          slot: PharmacyImageSlot;
          file?: Blob;
        }
      >({
        query: ({ owner, slot, file }) => ({
          url: path(owner) + "/" + slot,
          method: file ? "PUT" : "DELETE",
          sessionOwner: sessionOwner(owner),
          ...(file
            ? { body: file, headers: { "Content-Type": file.type } }
            : {}),
        }),
        invalidatesTags: (_result, _error, { owner }) => [
          { type: "MyPharmacy", id: owner.pharmacyId },
          "Pharmacy",
          "Catalog",
        ],
      }),
    }),
  });
export const {
  useGetMyPharmacyCommercialQuery,
  useUpdateMyPharmacyCommercialMutation,
  useSetMyPharmacyImageMutation,
} = myPharmacyApi;
