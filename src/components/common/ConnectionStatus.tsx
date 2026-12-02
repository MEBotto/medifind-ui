import { useEffect, useRef } from "react";

import { WifiOff, Wifi } from "lucide-react";

import { toast } from "sonner";

import { useOnlineStatus } from "@/hooks/useOnlineStatus";

// Constants

const CONNECTION_TOAST_ID = "connection-restored";

// Component

export function ConnectionStatus() {
  const isOnline = useOnlineStatus();

  const previousOnlineStatus = useRef(isOnline);

  // Connection notifications

  useEffect(() => {
    const wasOnline = previousOnlineStatus.current;

    previousOnlineStatus.current = isOnline;

    // Connection restored

    if (!wasOnline && isOnline) {
      toast.success("Conexión restablecida", {
        id: CONNECTION_TOAST_ID,

        description: "Ya podés continuar utilizando MediFind.",

        icon: <Wifi className="size-5" />,

        duration: 4000,
      });

      return;
    }

    // Connection lost

    if (wasOnline && !isOnline) {
      toast.dismiss(CONNECTION_TOAST_ID);
    }
  }, [isOnline]);

  // No persistent banner while connected

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="
        relative z-50 w-full
        border-b border-amber-200
        bg-amber-50
        text-amber-900
        dark:border-amber-900
        dark:bg-amber-950
        dark:text-amber-200
      "
    >
      <div
        className="
          mx-auto flex w-full max-w-7xl
          items-center justify-center
          gap-3 px-4 py-2.5
          sm:px-6
        "
      >
        <WifiOff
          aria-hidden="true"
          className="
            size-5 shrink-0
            text-amber-600
            dark:text-amber-400
          "
        />

        <div
          className="
            flex flex-col gap-0.5
            text-sm
            sm:flex-row
            sm:items-center sm:gap-2
          "
        >
          <span className="font-semibold">Estás sin conexión.</span>

          <span
            className="
              text-xs text-amber-800
              dark:text-amber-300
              sm:text-sm
            "
          >
            Algunas funciones no estarán disponibles hasta que recuperes la
            conexión.
          </span>
        </div>
      </div>
    </div>
  );
}
