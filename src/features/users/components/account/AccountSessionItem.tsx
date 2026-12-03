import {
  Monitor,
  Smartphone,
  Tablet,
  Globe,
  LogOut,
  CheckCircle2,
  Clock3,
  CalendarDays,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import { cn } from "@/lib/utils";

import {
  getSessionDevice,
  formatSessionDate,
} from "@/features/users/utils/session.utils";

import type { ActiveSession } from "@/features/users/types/session.types";

interface AccountSessionItemProps {
  session: ActiveSession;

  disabled?: boolean;

  onRevoke: (session: ActiveSession) => void;
}

export function AccountSessionItem({
  session,
  disabled = false,
  onRevoke,
}: AccountSessionItemProps) {
  const device = getSessionDevice(session.userAgent);

  const DeviceIcon = {
    desktop: Monitor,
    mobile: Smartphone,
    tablet: Tablet,
    unknown: Globe,
  }[device.type];

  return (
    <div
      className={cn(
        `
          min-w-0 space-y-4
          rounded-2xl border p-4

          transition-colors
        `,

        session.current
          ? `
            border-sky-200 bg-sky-50/70

            dark:border-sky-900
            dark:bg-sky-950/20
          `
          : `
            border-slate-200 bg-slate-50/70

            dark:border-slate-800
            dark:bg-slate-800/40
          `,
      )}
    >
      {/* Device information */}

      <div className="flex flex-wrap items-center gap-3">
        <div
          className="
            flex size-12 shrink-0
            items-center justify-center

            rounded-xl bg-brand-soft
            text-brand-text
          "
        >
          <DeviceIcon className="size-6" strokeWidth={1.7} />
        </div>

        <div className="min-w-0 flex-1 space-y-1">
          <h3
            className="
              wrap-break-word text-sm
              font-semibold text-slate-900

              dark:text-slate-100
            "
          >
            {device.browser} · {device.os}
          </h3>

          {session.current ? (
            <div
              className="
                inline-flex items-center gap-1.5

                rounded-full bg-emerald-100
                px-2.5 py-1

                text-xs font-medium text-emerald-700

                dark:bg-emerald-950/60
                dark:text-emerald-400
              "
            >
              <CheckCircle2 className="size-3.5" />
              Sesión actual
            </div>
          ) : (
            <p className="text-xs text-muted-foreground">
              Otro dispositivo o navegador
            </p>
          )}
        </div>

        {!session.current && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={disabled}
            onClick={() => onRevoke(session)}
            className="
              shrink-0 cursor-pointer gap-2

              rounded-lg border-red-200
              bg-white text-red-600

              hover:bg-red-50
              hover:text-red-700

              dark:border-red-900/60
              dark:bg-red-950/20
              dark:text-red-400
              dark:hover:bg-red-950/40
            "
          >
            <LogOut className="size-4" />
            Cerrar
          </Button>
        )}
      </div>

      {/* Session dates */}

      <div
        className="
          grid gap-3 border-t
          border-slate-200/70 pt-3

          sm:grid-cols-2

          dark:border-slate-700
        "
      >
        <div className="flex min-w-0 items-start gap-2">
          <CalendarDays
            className="
              mt-0.5 size-4 shrink-0
              text-muted-foreground
            "
          />

          <div className="min-w-0 space-y-1">
            <p className="text-xs text-muted-foreground">Inicio de sesión</p>

            <p className="text-xs font-medium">
              {formatSessionDate(session.startedAt)}
            </p>
          </div>
        </div>

        <div className="flex min-w-0 items-start gap-2">
          <Clock3
            className="
              mt-0.5 size-4 shrink-0
              text-muted-foreground
            "
          />

          <div className="min-w-0 space-y-1">
            <p className="text-xs text-muted-foreground">Última renovación</p>

            <p className="text-xs font-medium">
              {formatSessionDate(session.refreshedAt)}
            </p>
          </div>
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        Expira el {formatSessionDate(session.expiresAt)}
      </p>
    </div>
  );
}
