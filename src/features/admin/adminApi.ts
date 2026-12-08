import { baseApi, type RequestSessionOwner } from "@/services/baseApi";
import type {
  Page,
  Pharmacy,
  PharmacyInput,
} from "@/features/pharmacies/pharmacyApi";

export type AdminOwner = RequestSessionOwner & {
  generation: number;
  role: "ADMIN";
};
export type UserRole = "ADMIN" | "PHARMACIST" | "CUSTOMER";
export type AdminUser = {
  id: string;
  username: string;
  email: string | null;
  role: UserRole | string | null;
  active: boolean;
  pharmacyId: string | null;
  pharmacyName: string | null;
  firstName: string | null;
  lastName: string | null;
};
export type CreateAdminUser = {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  roleCode: UserRole;
  pharmacyId: string | null;
};
export type AccessChanges = {
  active?: boolean;
  roleCode?: UserRole;
  pharmacyId?: string | null;
};
type Envelope<T> = { data: T };
type UserFilters = {
  owner: AdminOwner;
  page: number;
  limit: number;
  search?: string;
  role?: UserRole;
  active?: "true" | "false";
  pharmacyId?: string;
};
type PharmacyFilters = {
  owner: AdminOwner;
  page: number;
  limit: number;
  search?: string;
};
export const adminApi = baseApi
  .enhanceEndpoints({
    addTagTypes: ["AdminUsers", "AdminPharmacies", "Pharmacy", "Catalog"],
  })
  .injectEndpoints({
    endpoints: (builder) => ({
      adminUsers: builder.query<Page<AdminUser>, UserFilters>({
        query: ({ owner, ...params }) => ({
          url: "/users",
          params,
          sessionOwner: owner,
          cache: "no-store",
        }),
        transformResponse: (r: Envelope<Page<AdminUser>>) => r.data,
        providesTags: ["AdminUsers"],
        keepUnusedDataFor: 0,
      }),
      adminCreateUser: builder.mutation<
        AdminUser,
        { owner: AdminOwner; body: CreateAdminUser }
      >({
        query: ({ owner, body }) => ({
          url: "/users",
          method: "POST",
          body,
          sessionOwner: owner,
        }),
        transformResponse: (r: Envelope<AdminUser>) => r.data,
        invalidatesTags: (_r, e) => (e ? [] : ["AdminUsers"]),
      }),
      adminUpdateAccess: builder.mutation<
        AdminUser,
        { owner: AdminOwner; id: string; body: AccessChanges }
      >({
        query: ({ owner, id, body }) => ({
          url: `/users/${encodeURIComponent(id)}/access`,
          method: "PATCH",
          body,
          sessionOwner: owner,
        }),
        transformResponse: (r: Envelope<AdminUser>) => r.data,
        invalidatesTags: (_r, e) => (e ? [] : ["AdminUsers"]),
      }),
      adminResetPassword: builder.mutation<
        null,
        { owner: AdminOwner; id: string; password: string }
      >({
        query: ({ owner, id, password }) => ({
          url: `/users/${encodeURIComponent(id)}/password`,
          method: "PUT",
          body: { password },
          sessionOwner: owner,
        }),
        transformResponse: (r: Envelope<null>) => r.data,
      }),
      adminPharmacies: builder.query<Page<Pharmacy>, PharmacyFilters>({
        query: ({ owner, ...params }) => ({
          url: "/pharmacys",
          params,
          sessionOwner: owner,
          cache: "no-store",
        }),
        transformResponse: (r: Envelope<Page<Pharmacy>>) => r.data,
        providesTags: ["AdminPharmacies", "Pharmacy"],
        keepUnusedDataFor: 0,
      }),
      adminPharmacy: builder.query<Pharmacy, { owner: AdminOwner; id: string }>(
        {
          query: ({ owner, id }) => ({
            url: `/pharmacys/${encodeURIComponent(id)}`,
            sessionOwner: owner,
            cache: "no-store",
          }),
          transformResponse: (r: Envelope<Pharmacy>) => r.data,
          providesTags: ["AdminPharmacies"],
          keepUnusedDataFor: 0,
        },
      ),
      adminSavePharmacy: builder.mutation<
        Pharmacy,
        { owner: AdminOwner; id?: string; body: PharmacyInput }
      >({
        query: ({ owner, id, body }) => ({
          url: id ? `/pharmacys/${encodeURIComponent(id)}` : "/pharmacys",
          method: id ? "PUT" : "POST",
          body,
          sessionOwner: owner,
        }),
        transformResponse: (r: Envelope<Pharmacy>) => r.data,
        invalidatesTags: (_r, e) =>
          e ? [] : ["AdminPharmacies", "AdminUsers", "Pharmacy", "Catalog"],
      }),
    }),
  });
export const {
  useAdminUsersQuery,
  useAdminCreateUserMutation,
  useAdminUpdateAccessMutation,
  useAdminResetPasswordMutation,
  useAdminPharmaciesQuery,
  useAdminPharmacyQuery,
  useAdminSavePharmacyMutation,
} = adminApi;
