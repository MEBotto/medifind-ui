import { useState } from "react";

import { Bell, AlertCircle } from "lucide-react";

import { useAppSelector } from "@/app/hooks";

import { IconButton } from "@/components/ui/icon-button";

import { Dialog, DialogTrigger } from "@/components/ui/dialog";

import {
  useGetNotificationsQuery,
  type NotificationOwner,
} from "../notificationsApi";

import { NotificationModal } from "./NotificationModal";

interface Props {
  owner: NotificationOwner;

  role: string | null;
}

function NotificationButtonContent({ owner, role }: Props) {
  const [open, setOpen] = useState(false);

  // Keep the unread count subscribed even
  // when the notification modal is closed.

  const query = useGetNotificationsQuery(
    {
      ...owner,

      unread: true,
    },
    {
      refetchOnMountOrArgChange: true,

      refetchOnFocus: true,

      refetchOnReconnect: true,
    },
  );

  const unreadCount = query.currentData?.total;

  const hasError = query.isError && unreadCount === undefined;

  const accessibleLabel = hasError
    ? "Notificaciones. Error al consultar."
    : unreadCount === undefined
      ? "Ver notificaciones"
      : `Ver notificaciones, ${unreadCount} sin leer`;

  async function refreshUnreadCount() {
    await query.refetch().unwrap();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <div
        className="
          relative flex shrink-0

          items-center
        "
      >
        <DialogTrigger asChild>
          <IconButton
            title="Notificaciones"
            aria-label={accessibleLabel}
            className="size-10 sm:size-11"
          >
            <Bell />
          </IconButton>
        </DialogTrigger>

        {/* Notification counter */}

        {!hasError && unreadCount !== undefined && unreadCount > 0 && (
          <span
            aria-hidden="true"
            className="
                pointer-events-none

                absolute -top-1.5 -right-1.5

                flex h-5 min-w-5

                items-center justify-center

                rounded-full px-1

                bg-[#1679ae] text-white

                text-[10px] font-bold
                leading-none tabular-nums

                ring-2 ring-white

                dark:bg-[#2b9ad5]
                dark:text-slate-950
                dark:ring-slate-900

                animate-in fade-in zoom-in-75

                duration-200
              "
          >
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}

        {/* Synchronization error */}

        {hasError && (
          <span
            aria-hidden="true"
            className="
              pointer-events-none

              absolute -top-1.5 -right-1.5

              flex size-5

              items-center justify-center

              rounded-full

              bg-red-500 text-white

              ring-2 ring-white
              dark:ring-slate-900
            "
          >
            <AlertCircle className="size-3.5" />
          </span>
        )}
      </div>

      {/* Mount the notification history only
          while the modal is open. */}

      {open && (
        <NotificationModal
          owner={owner}
          role={role}
          unreadCount={unreadCount}
          onClose={() => setOpen(false)}
          onRead={refreshUnreadCount}
        />
      )}
    </Dialog>
  );
}

export function NotificationButton() {
  const session = useAppSelector((state) => state.auth.session);

  const initialized = useAppSelector((state) => state.auth.initialized);

  const generation = useAppSelector((state) => state.auth.generation);

  // Notifications are only available to
  // authenticated users.

  if (!initialized || !session) {
    return null;
  }

  return (
    <NotificationButtonContent
      key={`${session.user.id}:${generation}`}
      owner={{
        userId: session.user.id,

        generation,
      }}
      role={session.user.role}
    />
  );
}
