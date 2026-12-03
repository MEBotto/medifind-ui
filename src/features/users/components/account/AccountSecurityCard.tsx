import { useState } from "react";

import {
  ShieldCheck,
  LockKeyhole,
  MonitorSmartphone,
  ChevronRight,
  Info,
  type LucideIcon,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

import { Button } from "@/components/ui/button";

import { AccountChangePasswordDialog } from "./AccountChangePasswordDialog";
import { AccountSessionsDialog } from "./AccountSessionsDialog";

import type { ProfileOwner } from "@/features/users/types/profile.types";

interface AccountSecurityCardProps {
  owner: ProfileOwner;
}

interface SecurityOptionProps {
  icon: LucideIcon;

  title: string;
  description: string;
  actionLabel: string;

  onClick: () => void;
}

function SecurityOption({
  icon: Icon,
  title,
  description,
  actionLabel,
  onClick,
}: SecurityOptionProps) {
  return (
    <div
      className="
        flex flex-col gap-4

        rounded-xl border border-slate-200/70
        bg-slate-50/70 p-4

        sm:flex-row sm:items-center
        sm:justify-between

        dark:border-slate-800
        dark:bg-slate-800/40
      "
    >
      <div className="flex min-w-0 items-start gap-3">
        <div
          className="
            flex size-11 shrink-0
            items-center justify-center

            rounded-xl bg-brand-soft
            text-brand-text
          "
        >
          <Icon className="size-5" strokeWidth={1.8} />
        </div>

        <div className="min-w-0 space-y-1.5">
          <h3
            className="
              text-sm font-semibold
              text-slate-900

              dark:text-slate-100
            "
          >
            {title}
          </h3>

          <p className="text-sm text-muted-foreground">{description}</p>
        </div>
      </div>

      <Button
        type="button"
        variant="outline"
        onClick={onClick}
        className="
          h-10 shrink-0 cursor-pointer gap-2

          rounded-xl border-sky-200
          bg-white px-4 text-brand-text

          hover:bg-brand-soft
          hover:text-brand-text

          dark:border-sky-900
          dark:bg-slate-900
        "
      >
        {actionLabel}

        <ChevronRight className="size-4" />
      </Button>
    </div>
  );
}

export function AccountSecurityCard({ owner }: AccountSecurityCardProps) {
  const [passwordOpen, setPasswordOpen] = useState(false);

  const [sessionsOpen, setSessionsOpen] = useState(false);

  return (
    <Card
      className="
        w-full min-w-0 gap-0

        rounded-2xl border-slate-200
        bg-white py-0 shadow-sm

        dark:border-slate-800
        dark:bg-slate-900
      "
    >
      {/* Header */}

      <div
        className="
          flex items-center gap-3

          border-b border-slate-100
          p-5 sm:p-6

          dark:border-slate-800
        "
      >
        <div
          className="
            flex size-12 shrink-0
            items-center justify-center

            rounded-2xl bg-brand-soft
            text-brand-text
          "
        >
          <ShieldCheck className="size-6" strokeWidth={1.7} />
        </div>

        <div className="min-w-0 space-y-1">
          <h2
            className="
              text-lg font-semibold
              tracking-tight text-slate-900

              sm:text-xl

              dark:text-slate-100
            "
          >
            Seguridad de la cuenta
          </h2>

          <p className="text-sm text-muted-foreground">
            Protegé el acceso a tu cuenta de MediFind.
          </p>
        </div>
      </div>

      {/* Security options */}

      <CardContent className="space-y-4 p-5 sm:p-6">
        <SecurityOption
          icon={LockKeyhole}
          title="Contraseña"
          description="Actualizá tu contraseña para mantener tu cuenta protegida."
          actionLabel="Cambiar contraseña"
          onClick={() => setPasswordOpen(true)}
        />

        <SecurityOption
          icon={MonitorSmartphone}
          title="Sesiones activas"
          description="Consultá y administrá los dispositivos conectados a tu cuenta."
          actionLabel="Ver sesiones"
          onClick={() => setSessionsOpen(true)}
        />

        <div className="flex items-start gap-2 pt-1">
          <Info
            className="
              mt-0.5 size-4 shrink-0
              text-brand-text
            "
          />

          <p className="text-xs leading-relaxed text-muted-foreground">
            Por seguridad, al cambiar tu contraseña se cerrarán todas las
            sesiones anteriores.
          </p>
        </div>
      </CardContent>

      {/* Password dialog */}

      {passwordOpen && (
        <AccountChangePasswordDialog
          open={passwordOpen}
          onOpenChange={setPasswordOpen}
          owner={owner}
        />
      )}

      {/* Sessions dialog */}

      {sessionsOpen && (
        <AccountSessionsDialog
          open={sessionsOpen}
          onOpenChange={setSessionsOpen}
          owner={owner}
        />
      )}
    </Card>
  );
}
