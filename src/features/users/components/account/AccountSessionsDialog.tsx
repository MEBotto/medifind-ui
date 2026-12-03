import { useState } from "react";

import {
  MonitorSmartphone,
  ShieldCheck,
  RefreshCw,
  AlertCircle,
  LogOut,
  LoaderCircle,
  Info,
} from "lucide-react";

import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import {
  useGetMySessionsQuery,
  useRevokeMySessionMutation,
  useRevokeOtherSessionsMutation,
} from "@/features/users/sessionsApi";

import {
  getSessionDevice,
  getSessionErrorMessage,
} from "@/features/users/utils/session.utils";

import type { ProfileOwner } from "@/features/users/types/profile.types";

import type { ActiveSession } from "@/features/users/types/session.types";

import { AccountSessionItem } from "./AccountSessionItem";

interface AccountSessionsDialogProps {
  open: boolean;

  onOpenChange: (open: boolean) => void;

  owner: ProfileOwner;
}

type Confirmation =
  | {
      type: "single";
      session: ActiveSession;
    }
  | {
      type: "all";
    };

export function AccountSessionsDialog({
  open,
  onOpenChange,
  owner,
}: AccountSessionsDialogProps) {
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);

  const sessionsQuery = useGetMySessionsQuery(owner, {
    skip: !open,

    refetchOnMountOrArgChange: true,
    refetchOnFocus: true,
  });

  const [revokeSession, { isLoading: isRevoking }] =
    useRevokeMySessionMutation();

  const [revokeOthers, { isLoading: isRevokingOthers }] =
    useRevokeOtherSessionsMutation();

  const blocked = isRevoking || isRevokingOthers;

  const sessions = sessionsQuery.currentData ?? [];

  const currentSession = sessions.find((session) => session.current);

  const otherSessions = sessions.filter((session) => !session.current);

  function requestRevoke(session: ActiveSession) {
    if (blocked || session.current) return;

    setConfirmation({
      type: "single",
      session,
    });
  }

  async function confirmRevoke() {
    if (!confirmation || blocked) return;

    try {
      if (confirmation.type === "all") {
        await revokeOthers(owner).unwrap();

        toast.success("Se cerraron las demás sesiones");
      } else {
        await revokeSession({
          owner,
          sessionId: confirmation.session.id,
        }).unwrap();

        toast.success("Sesión cerrada correctamente");
      }

      setConfirmation(null);
    } catch (error) {
      toast.error(getSessionErrorMessage(error));
    }
  }

  const selectedDevice =
    confirmation?.type === "single"
      ? getSessionDevice(confirmation.session.userAgent)
      : null;

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(value) => {
          if (!blocked && !confirmation) {
            onOpenChange(value);
          }
        }}
      >
        <DialogContent
          showCloseButton={!blocked}
          className="
            flex h-auto min-h-0
            max-h-[90dvh]
            w-[calc(100%-2rem)] max-w-2xl!
            flex-col gap-0 overflow-hidden

            rounded-3xl border-slate-200
            bg-white p-0 shadow-2xl

            dark:border-slate-800
            dark:bg-slate-900
          "
          onEscapeKeyDown={(event) => {
            if (blocked || confirmation) {
              event.preventDefault();
            }
          }}
          onPointerDownOutside={(event) => {
            if (blocked || confirmation) {
              event.preventDefault();
            }
          }}
        >
          {/* Header */}

          <DialogHeader
            className="
              shrink-0 border-b
              border-slate-100

              p-5 pr-12 text-left
              sm:p-6 sm:pr-12

              dark:border-slate-800
            "
          >
            <div className="flex items-center gap-3">
              <div
                className="
                  flex size-12 shrink-0
                  items-center justify-center

                  rounded-2xl bg-brand-soft
                  text-brand-text
                "
              >
                <MonitorSmartphone className="size-6" strokeWidth={1.7} />
              </div>

              <div className="min-w-0 space-y-1">
                <DialogTitle className="text-xl font-semibold">
                  Sesiones activas
                </DialogTitle>

                <DialogDescription>
                  Administrá los dispositivos conectados a tu cuenta de
                  MediFind.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          {/* Scrollable content */}

          <div
            className="
              catalog-scrollbar

              min-h-0 shrink space-y-5
              overflow-x-hidden overflow-y-auto
              overscroll-contain

              p-5 sm:p-6
            "
          >
            {sessionsQuery.isLoading ? (
              <div className="space-y-4">
                <Skeleton className="h-4 w-32" />

                <Skeleton className="h-36 rounded-2xl" />

                <Skeleton className="h-4 w-36" />

                <Skeleton className="h-36 rounded-2xl" />
              </div>
            ) : sessionsQuery.isError ? (
              <div
                className="
                  flex flex-col items-center
                  gap-4 py-8 text-center
                "
              >
                <AlertCircle className="size-9 text-destructive" />

                <p role="alert" className="text-sm text-muted-foreground">
                  {getSessionErrorMessage(sessionsQuery.error)}
                </p>

                <Button
                  type="button"
                  variant="outline"
                  disabled={sessionsQuery.isFetching}
                  onClick={() => void sessionsQuery.refetch()}
                  className="
                    cursor-pointer gap-2 rounded-xl
                  "
                >
                  <RefreshCw className="size-4" />
                  Reintentar
                </Button>
              </div>
            ) : (
              <>
                {/* Session summary */}

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm text-muted-foreground">
                    {sessions.length}{" "}
                    {sessions.length === 1
                      ? "sesión activa"
                      : "sesiones activas"}
                  </p>

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={blocked || sessionsQuery.isFetching}
                    onClick={() => void sessionsQuery.refetch()}
                    className="
                      cursor-pointer gap-2
                      text-brand-text

                      hover:bg-brand-soft
                      hover:text-brand-text
                    "
                  >
                    <RefreshCw
                      className={`
                        size-4
                        ${sessionsQuery.isFetching ? "animate-spin" : ""}
                      `}
                    />
                    Actualizar
                  </Button>
                </div>

                {/* Current session */}

                <section className="space-y-3">
                  <h3
                    className="
                      text-xs font-semibold
                      tracking-wide
                      text-muted-foreground uppercase
                    "
                  >
                    Este dispositivo
                  </h3>

                  {currentSession ? (
                    <AccountSessionItem
                      session={currentSession}
                      disabled={blocked}
                      onRevoke={requestRevoke}
                    />
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      No se pudo identificar la sesión actual.
                    </p>
                  )}
                </section>

                {/* Other sessions */}

                <section className="space-y-3">
                  <h3
                    className="
                      text-xs font-semibold
                      tracking-wide
                      text-muted-foreground uppercase
                    "
                  >
                    Otras sesiones
                  </h3>

                  {otherSessions.length > 0 ? (
                    otherSessions.map((session) => (
                      <AccountSessionItem
                        key={session.id}
                        session={session}
                        disabled={blocked}
                        onRevoke={requestRevoke}
                      />
                    ))
                  ) : (
                    <div
                      className="
                        flex items-center gap-4
                        rounded-xl border border-dashed
                        border-slate-200 p-4

                        dark:border-slate-700
                      "
                    >
                      <div
                        className="
                          flex size-12 shrink-0
                          items-center justify-center
                          rounded-full bg-brand-soft
                          text-brand-text
                        "
                      >
                        <ShieldCheck className="size-6" />
                      </div>

                      <div className="min-w-0 space-y-1">
                        <p className="text-sm font-semibold">
                          No hay otras sesiones activas
                        </p>

                        <p className="text-xs text-muted-foreground">
                          No encontramos otras sesiones abiertas en tu cuenta.
                        </p>
                      </div>
                    </div>
                  )}
                </section>

                {/* Security advice */}

                <div
                  className="
                    flex items-start gap-3

                    rounded-xl border border-sky-200
                    bg-sky-50/70 p-4

                    dark:border-sky-900
                    dark:bg-sky-950/20
                  "
                >
                  <Info
                    className="
                      mt-0.5 size-5 shrink-0
                      text-brand-text
                    "
                  />

                  <div className="min-w-0 space-y-1">
                    <p className="text-sm font-semibold text-brand-text">
                      ¿No reconocés algún dispositivo?
                    </p>

                    <p className="text-xs leading-relaxed text-muted-foreground">
                      Cerrá las sesiones que no reconozcas y considerá cambiar
                      tu contraseña para proteger tu cuenta.
                    </p>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Fixed footer */}

          <footer
            className="
              flex shrink-0 flex-wrap
              items-center justify-between gap-3

              border-t border-slate-100
              p-5 sm:px-6

              dark:border-slate-800
            "
          >
            {currentSession && otherSessions.length > 0 && (
              <Button
                type="button"
                variant="outline"
                disabled={blocked || sessionsQuery.isError}
                onClick={() => setConfirmation({ type: "all" })}
                className="
                  h-10 cursor-pointer gap-2
                  rounded-xl border-red-200
                  text-red-600

                  hover:bg-red-50
                  hover:text-red-700

                  dark:border-red-900/60
                  dark:text-red-400
                  dark:hover:bg-red-950/40
                "
              >
                <LogOut className="size-4" />
                Cerrar las demás sesiones
              </Button>
            )}

            <Button
              type="button"
              disabled={blocked}
              onClick={() => onOpenChange(false)}
              className="
                h-10 cursor-pointer rounded-xl

                bg-brand px-6
                text-brand-foreground

                hover:bg-brand-hover
              "
            >
              Listo
            </Button>
          </footer>
        </DialogContent>
      </Dialog>

      {/* Revoke confirmation */}

      <AlertDialog
        open={confirmation !== null}
        onOpenChange={(value) => {
          if (!value && !blocked) {
            setConfirmation(null);
          }
        }}
      >
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmation?.type === "all"
                ? "¿Cerrar las demás sesiones?"
                : "¿Cerrar esta sesión?"}
            </AlertDialogTitle>

            <AlertDialogDescription>
              {confirmation?.type === "all"
                ? "Se cerrarán todas las sesiones anteriores excepto la que estás utilizando actualmente."
                : `Se cerrará la sesión de ${selectedDevice?.browser ?? "este navegador"} en ${selectedDevice?.os ?? "el dispositivo seleccionado"}. Será necesario volver a iniciar sesión.`}
            </AlertDialogDescription>
          </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={blocked}>Cancelar</AlertDialogCancel>

            <AlertDialogAction
              disabled={blocked}
              onClick={(event) => {
                event.preventDefault();

                void confirmRevoke();
              }}
              className="
                gap-2 bg-red-600 text-white
                hover:bg-red-700
              "
            >
              {blocked ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <LogOut className="size-4" />
              )}

              {blocked ? "Cerrando..." : "Confirmar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
