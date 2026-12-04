import { baseApi } from "@/services/baseApi";

export interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  message: string;
  catalogRequestId: string | null;
  orderId?: string | null;
  readAt: string | null;
  createdAt: string;
}

export interface NotificationOwner {
  userId: string;
  generation: number;
}

export interface NotificationListInput extends NotificationOwner {
  unread?: boolean;
}

export interface NotificationPage {
  data: Notification[];
  total: number;
}

export interface MarkNotificationReadInput extends NotificationOwner {
  id: string;
}

export interface MarkAllNotificationsReadResult {
  success: boolean;
  updated: number;
}

export const notificationsApi = baseApi
  .enhanceEndpoints({
    addTagTypes: [
      "Notifications",
      "Orders",
      "PharmacyOrders",
      "Inventory",
      "Catalog",
      "CatalogRequests",
      "Category",
      "Laboratory",
    ],
  })
  .injectEndpoints({
    endpoints: (builder) => ({
      // Notification history

      getNotifications: builder.query<
        NotificationPage,
        NotificationListInput | boolean | void
      >({
        query: (input) => {
          if (typeof input !== "object") {
            return {
              url: "/notifications",

              params: input === undefined ? undefined : { unread: input },

              cache: "no-store",
            };
          }

          const { unread, userId, generation } = input;

          return {
            url: "/notifications",

            params: unread === undefined ? undefined : { unread },

            cache: "no-store",

            sessionOwner: {
              userId,
              generation,
            },
          };
        },

        providesTags: ["Notifications"],

        keepUnusedDataFor: 0,
      }),

      // Mark one notification as read

      markNotificationRead: builder.mutation<
        { success: boolean },
        MarkNotificationReadInput | string
      >({
        query: (input) => {
          if (typeof input === "string") {
            return {
              url: `/notifications/${encodeURIComponent(input)}/read`,

              method: "PATCH",
            };
          }

          const { id, userId, generation } = input;

          return {
            url: `/notifications/${encodeURIComponent(id)}/read`,

            method: "PATCH",

            sessionOwner: {
              userId,
              generation,
            },
          };
        },

        invalidatesTags: ["Notifications"],
      }),

      // Mark all notifications as read

      markAllNotificationsRead: builder.mutation<
        MarkAllNotificationsReadResult,
        NotificationOwner
      >({
        query: (owner) => ({
          url: "/notifications/read-all",

          method: "PATCH",

          sessionOwner: {
            userId: owner.userId,
            generation: owner.generation,
          },
        }),

        invalidatesTags: ["Notifications"],
      }),
    }),

    overrideExisting: false,
  });

export const {
  useGetNotificationsQuery,
  useLazyGetNotificationsQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
} = notificationsApi;
