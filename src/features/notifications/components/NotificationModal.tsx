import { useRef, useState } from "react";

import {
  Bell,
  BellRing,
  BellOff,
  ClipboardList,
  Package,
  ShoppingBag,
  CheckCircle2,
  XCircle,
  RefreshCw,
  AlertCircle,
  CheckCheck,
  LoaderCircle,
  ArrowRight,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import { toast } from "sonner";

import { cn } from "@/lib/utils";

import { store } from "@/app/store";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import {
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import { formatOrderDate } from "@/features/orders/orderPresentation";

import {
  useGetNotificationsQuery,
  useMarkNotificationReadMutation,
  useMarkAllNotificationsReadMutation,
  type Notification,
  type NotificationOwner,
} from "../notificationsApi";

interface Props {
  owner: NotificationOwner;

  role: string | null;

  unreadCount?: number;

  onClose: () => void;

  onRead: () => Promise<void>;
}

// Notification presentation

function getNotificationPresentation(type: string) {
  switch (type) {
    case "ORDER_PENDING":
      return {
        icon: ClipboardList,

        color: `
          bg-amber-50 text-amber-700

          dark:bg-amber-950/40
          dark:text-amber-300
        `,
      };

    case "ORDER_PREPARING":
      return {
        icon: Package,

        color: `
          bg-sky-50 text-sky-700

          dark:bg-sky-950/40
          dark:text-sky-300
        `,
      };

    case "ORDER_READY":
      return {
        icon: ShoppingBag,

        color: `
          bg-teal-50 text-teal-700

          dark:bg-teal-950/40
          dark:text-teal-300
        `,
      };

    case "ORDER_DELIVERED":
      return {
        icon: CheckCircle2,

        color: `
          bg-emerald-50 text-emerald-700

          dark:bg-emerald-950/40
          dark:text-emerald-300
        `,
      };

    case "ORDER_CANCELLED":
      return {
        icon: XCircle,

        color: `
          bg-red-50 text-red-700

          dark:bg-red-950/40
          dark:text-red-300
        `,
      };

    default:
      return {
        icon: Bell,

        color: `
          bg-brand-soft text-brand-text
        `,
      };
  }
}

// Notification item

interface NotificationItemProps {
  notification: Notification;

  isReading: boolean;

  disabled: boolean;

  onRead: () => void;

  onNavigate?: () => void;
}

function NotificationItem({
  notification,
  isReading,
  disabled,
  onRead,
  onNavigate,
}: NotificationItemProps) {
  const presentation = getNotificationPresentation(notification.type);

  const Icon = presentation.icon;

  const unread = !notification.readAt;

  return (
    <article
      className={cn(
        `
          border-b border-border/60

          transition-colors

          last:border-b-0
        `,

        unread
          ? `
              bg-sky-50/60

              dark:bg-sky-950/20
            `
          : `
              bg-white

              dark:bg-slate-900
            `,
      )}
    >
      {/* Clickable notification */}

      <button
        type="button"
        disabled={disabled || !unread}
        onClick={onRead}
        aria-label={
          unread
            ? `Marcar como leída: ${notification.title}`
            : notification.title
        }
        className={cn(
          `
            flex w-full min-w-0

            items-start gap-3

            px-4 py-4 sm:px-5

            text-left

            transition-colors

            focus-visible:outline-none
            focus-visible:ring-2
            focus-visible:ring-inset
            focus-visible:ring-brand/30
          `,

          unread
            ? `
                cursor-pointer

                hover:bg-sky-100/70

                dark:hover:bg-sky-950/40
              `
            : "cursor-default",

          disabled && unread && "cursor-wait",
        )}
      >
        {/* Notification icon */}

        <div
          className={cn(
            `
              flex size-11 shrink-0

              items-center justify-center

              rounded-xl
            `,

            presentation.color,
          )}
        >
          {isReading ? (
            <LoaderCircle className="size-5 animate-spin" />
          ) : (
            <Icon className="size-5" />
          )}
        </div>

        {/* Notification content */}

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-start justify-between gap-2">
            <span
              className={cn(
                "wrap-anywhere text-sm",

                unread ? "font-semibold" : "font-medium",
              )}
            >
              {notification.title}
            </span>

            {unread && (
              <span
                aria-label="Sin leer"
                className="
                  mt-1.5 size-2 shrink-0

                  rounded-full bg-brand
                "
              />
            )}
          </div>

          <p
            className="
              wrap-anywhere whitespace-pre-wrap

              text-sm leading-relaxed

              text-muted-foreground
            "
          >
            {notification.message}
          </p>

          <p className="text-xs text-muted-foreground">
            {formatOrderDate(notification.createdAt)}
          </p>
        </div>
      </button>

      {/* Related order navigation */}

      {onNavigate && (
        <div className="pb-3 pl-18 pr-4 sm:pl-19">
          <button
            type="button"
            disabled={disabled}
            onClick={onNavigate}
            className="
              inline-flex cursor-pointer

              items-center gap-1.5

              text-xs font-medium

              text-brand-text

              hover:underline

              disabled:cursor-not-allowed
              disabled:opacity-50
            "
          >
            Ir a pedidos
            <ArrowRight className="size-3.5" />
          </button>
        </div>
      )}
    </article>
  );
}

// Notification modal

export function NotificationModal({
  owner,
  role,
  unreadCount,
  onClose,
  onRead,
}: Props) {
  const navigate = useNavigate();

  // Filters

  const [onlyUnread, setOnlyUnread] = useState(false);

  // Operation state

  const pending = useRef(false);

  const [readingId, setReadingId] = useState<string | null>(null);

  const [readingAll, setReadingAll] = useState(false);

  // Remote data

  const query = useGetNotificationsQuery(
    {
      ...owner,

      unread: onlyUnread,
    },

    {
      refetchOnMountOrArgChange: true,

      refetchOnFocus: true,

      refetchOnReconnect: true,
    },
  );

  const [markNotificationRead, { isLoading: isMarkingRead }] =
    useMarkNotificationReadMutation();

  const [markAllNotificationsRead, { isLoading: isMarkingAllRead }] =
    useMarkAllNotificationsReadMutation();

  // Derived state

  const notifications = query.currentData?.data ?? [];

  const loading = !query.currentData && !query.isError;

  const busy =
    isMarkingRead || isMarkingAllRead || readingId !== null || readingAll;

  const hasUnread =
    unreadCount !== undefined
      ? unreadCount > 0
      : notifications.some((notification) => !notification.readAt);

  const ordersPath =
    role === "PHARMACIST"
      ? "/dashboard/pharmacy-orders"
      : role === "CUSTOMER"
        ? "/dashboard/orders"
        : null;

  // Session protection

  function isCurrentSession() {
    const auth = store.getState().auth;

    return (
      auth.generation === owner.generation &&
      auth.session?.user.id === owner.userId
    );
  }

  // Refresh inbox and unread counter.

  async function refreshNotifications() {
    if (!isCurrentSession()) return;

    await Promise.allSettled([query.refetch().unwrap(), onRead()]);
  }

  // Mark one notification as read.

  async function handleRead(notification: Notification): Promise<boolean> {
    if (notification.readAt) {
      return true;
    }

    if (pending.current || !isCurrentSession()) {
      return false;
    }

    pending.current = true;

    setReadingId(notification.id);

    try {
      await markNotificationRead({
        ...owner,

        id: notification.id,
      }).unwrap();

      if (!isCurrentSession()) {
        return false;
      }

      await refreshNotifications();

      return isCurrentSession();
    } catch {
      if (isCurrentSession()) {
        toast.error("No pudimos marcar la notificación como leída.");
      }

      return false;
    } finally {
      pending.current = false;

      setReadingId(null);
    }
  }

  // Mark the entire unread inbox as read.

  async function handleReadAll() {
    if (pending.current || !hasUnread || !isCurrentSession()) {
      return;
    }

    pending.current = true;

    setReadingAll(true);

    try {
      const result = await markAllNotificationsRead(owner).unwrap();

      if (!isCurrentSession()) {
        return;
      }

      await refreshNotifications();

      if (!isCurrentSession()) {
        return;
      }

      if (result.updated > 0) {
        toast.success("Todas las notificaciones fueron marcadas como leídas.");
      } else {
        toast.success("No tenés notificaciones pendientes.");
      }
    } catch {
      if (isCurrentSession()) {
        toast.error("No pudimos marcar todas las notificaciones como leídas.");
      }
    } finally {
      pending.current = false;

      setReadingAll(false);
    }
  }

  // Navigate to the corresponding order module.

  async function handleNavigate(notification: Notification) {
    if (!ordersPath || pending.current || !isCurrentSession()) {
      return;
    }

    if (!notification.readAt) {
      const success = await handleRead(notification);

      if (!success) return;
    }

    if (!isCurrentSession()) {
      return;
    }

    onClose();

    navigate(ordersPath);
  }

  return (
    <DialogContent
      className="
        flex min-h-0 max-h-[85dvh]

        w-[calc(100%-2rem)]
        max-w-lg!

        flex-col gap-0 overflow-hidden

        rounded-3xl border-slate-200

        bg-white p-0 shadow-2xl

        **:data-[slot=dialog-close]:cursor-pointer

        dark:border-slate-800
        dark:bg-slate-900
      "
    >
      {/* Header */}

      <DialogHeader
        className="
          shrink-0 border-b

          border-border/60

          p-5 pr-12

          text-left
        "
      >
        <div className="flex items-center gap-3">
          <div
            className="
              flex size-12 shrink-0

              items-center justify-center

              rounded-2xl

              bg-brand-soft
              text-brand-text
            "
          >
            <BellRing className="size-6" />
          </div>

          <div className="min-w-0 space-y-1">
            <DialogTitle className="text-xl">Notificaciones</DialogTitle>

            <DialogDescription>
              Mantenete al tanto de las novedades de MediFind.
            </DialogDescription>
          </div>
        </div>
      </DialogHeader>

      {/* Filters and bulk actions */}

      <div
        className="
          shrink-0 space-y-3

          border-b border-border/60

          p-3 sm:px-5
        "
      >
        {/* Filter toolbar */}

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            className="
              flex items-center gap-1

              rounded-xl

              bg-slate-100 p-1

              dark:bg-slate-800
            "
          >
            <button
              type="button"
              aria-pressed={!onlyUnread}
              onClick={() => setOnlyUnread(false)}
              disabled={busy}
              className={cn(
                `
                  cursor-pointer rounded-lg

                  px-3 py-2

                  text-xs font-medium

                  transition-colors

                  disabled:cursor-not-allowed
                `,

                !onlyUnread
                  ? `
                      bg-white text-brand-text
                      shadow-sm

                      dark:bg-slate-700
                    `
                  : `
                      text-muted-foreground

                      hover:text-foreground
                    `,
              )}
            >
              Todas
            </button>

            <button
              type="button"
              aria-pressed={onlyUnread}
              onClick={() => setOnlyUnread(true)}
              disabled={busy}
              className={cn(
                `
                  flex cursor-pointer

                  items-center gap-1.5

                  rounded-lg px-3 py-2

                  text-xs font-medium

                  transition-colors

                  disabled:cursor-not-allowed
                `,

                onlyUnread
                  ? `
                      bg-white text-brand-text

                      shadow-sm

                      dark:bg-slate-700
                    `
                  : `
                      text-muted-foreground

                      hover:text-foreground
                    `,
              )}
            >
              Sin leer
              {unreadCount !== undefined && unreadCount > 0 && (
                <span
                  className="
                      rounded-full

                      bg-brand-soft

                      px-1.5 py-0.5

                      text-[10px]
                      font-semibold
                      tabular-nums

                      text-brand-text
                    "
                >
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </button>
          </div>

          {/* Refresh */}

          <Button
            type="button"
            variant="outline"
            size="icon"
            aria-label="Actualizar notificaciones"
            title="Actualizar notificaciones"
            disabled={query.isFetching || busy}
            onClick={() => void refreshNotifications()}
            className="
              size-9 cursor-pointer rounded-xl

              hover:border-brand/30
              hover:bg-brand-soft
              hover:text-brand-text

              disabled:cursor-not-allowed
            "
          >
            <RefreshCw
              className={cn(
                "size-4",

                query.isFetching && "animate-spin",
              )}
            />
          </Button>
        </div>

        {/* Unread count and mark-all action */}

        <div
          className="
            flex flex-wrap items-center

            justify-between gap-2
          "
        >
          <p
            role="status"
            aria-live="polite"
            className="
              text-xs tabular-nums

              text-muted-foreground
            "
          >
            {unreadCount === undefined
              ? "Notificaciones pendientes"
              : unreadCount === 0
                ? "Estás al día"
                : `${unreadCount} sin leer`}
          </p>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={!hasUnread || busy}
            onClick={() => void handleReadAll()}
            className="
              h-8 cursor-pointer gap-1.5

              rounded-lg px-2

              text-xs font-medium

              text-brand-text

              hover:bg-brand-soft
              hover:text-brand-text

              disabled:cursor-not-allowed
              disabled:opacity-40
            "
          >
            {readingAll ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <CheckCheck className="size-4" />
            )}

            {readingAll
              ? "Marcando como leídas..."
              : "Marcar todas como leídas"}
          </Button>
        </div>
      </div>

      {/* Scrollable notification history */}

      <div
        aria-busy={loading}
        className="
          catalog-scrollbar

          min-h-0 flex-1

          overflow-x-hidden
          overflow-y-auto

          overscroll-contain
        "
      >
        {query.isError ? (
          /* Request error */

          <div
            role="alert"
            className="
              flex min-h-64 flex-col

              items-center justify-center

              gap-3 p-6 text-center
            "
          >
            <AlertCircle className="size-8 text-destructive" />

            <h3 className="font-semibold">
              No pudimos cargar las notificaciones
            </h3>

            <p className="text-sm text-muted-foreground">
              Intentá actualizar nuevamente.
            </p>

            <Button
              type="button"
              variant="outline"
              disabled={query.isFetching || busy}
              onClick={() => void refreshNotifications()}
              className="
                cursor-pointer gap-2

                rounded-xl
              "
            >
              <RefreshCw className="size-4" />
              Reintentar
            </Button>
          </div>
        ) : loading ? (
          /* Loading skeletons */

          <div className="space-y-4 p-4">
            {Array.from({
              length: 4,
            }).map((_, index) => (
              <div key={index} className="flex items-start gap-3">
                <Skeleton className="size-11 shrink-0 rounded-xl" />

                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-40" />

                  <Skeleton className="h-3 w-full" />

                  <Skeleton className="h-3 w-24" />
                </div>
              </div>
            ))}
          </div>
        ) : notifications.length === 0 ? (
          /* Empty state */

          <div
            className="
              flex min-h-64 flex-col

              items-center justify-center

              gap-4 p-6 text-center
            "
          >
            <div
              className="
                flex size-16

                items-center justify-center

                rounded-full

                bg-brand-soft

                text-brand-text
              "
            >
              {onlyUnread ? (
                <CheckCircle2 className="size-8" />
              ) : (
                <BellOff className="size-8" />
              )}
            </div>

            <div className="max-w-xs space-y-2">
              <h3 className="font-semibold">
                {onlyUnread ? "Estás al día" : "No tenés notificaciones"}
              </h3>

              <p className="text-sm text-muted-foreground">
                {onlyUnread
                  ? "No hay notificaciones pendientes de lectura."
                  : "Las novedades de tu cuenta aparecerán acá."}
              </p>
            </div>
          </div>
        ) : (
          /* Notifications */

          notifications.map((notification) => (
            <NotificationItem
              key={notification.id}
              notification={notification}
              isReading={readingId === notification.id}
              disabled={busy}
              onRead={() => void handleRead(notification)}
              onNavigate={
                notification.orderId && ordersPath
                  ? () => void handleNavigate(notification)
                  : undefined
              }
            />
          ))
        )}
      </div>

      {/* Footer */}

      <footer
        className="
          flex shrink-0 flex-wrap

          items-center justify-between gap-3

          border-t border-border/60

          p-4
        "
      >
        <span className="text-xs text-muted-foreground">
          {query.currentData
            ? `${notifications.length} de ${query.currentData.total} notificaciones`
            : "Historial de notificaciones"}
        </span>

        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          className="
            cursor-pointer rounded-xl

            hover:bg-brand-soft
            hover:text-brand-text
          "
        >
          Cerrar
        </Button>
      </footer>
    </DialogContent>
  );
}
