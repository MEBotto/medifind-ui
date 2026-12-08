import "@/components/common/filters/filter-controls.css";
import { useState } from "react";
import { skipToken } from "@reduxjs/toolkit/query";
import { Navigate } from "react-router-dom";
import {
  BarChart3,
  CalendarDays,
  Download,
  FileText,
  RefreshCw,
  Info,
} from "lucide-react";
import { toast } from "sonner";
import { useGetPublicPharmacyQuery } from "@/features/pharmacies/publicPharmacyApi";
import { openReportPrint } from "@/features/reports/reportPrint";
import { useAppSelector } from "@/app/hooks";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useMyProfile } from "@/features/users/hooks/useMyProfile";
import { useGetPharmacyReportQuery } from "@/features/reports/reportsApi";
import { ReportDashboard } from "@/features/reports/ReportDashboard";
import {
  downloadReport,
  formatReportTimestamp,
  presetPeriod,
  todayArgentina,
  validPeriod,
} from "@/features/reports/reportUtils";
import type { ReportGroup, ReportPeriod } from "@/features/reports/reportTypes";
import { cn } from "@/lib/utils";

function ReportsContent() {
  const {
    profile,
    owner,
    isError: profileError,
    isFetching: profileLoading,
    refetch: refetchProfile,
  } = useMyProfile();
  const [draft, setDraft] = useState<ReportPeriod>(() => presetPeriod(30));
  const [period, setPeriod] = useState<ReportPeriod>(() => presetPeriod(30));
  const today = todayArgentina();
  const valid = validPeriod(draft, today);
  const dirty = JSON.stringify(draft) !== JSON.stringify(period);
  const query = useGetPharmacyReportQuery(
    owner && profile?.pharmacyId
      ? { ...period, owner, pharmacyId: profile.pharmacyId }
      : skipToken,
    {
      refetchOnMountOrArgChange: true,
      refetchOnFocus: true,
      refetchOnReconnect: true,
    },
  );
  const report = query.currentData;
  const { currentData: pharmacy } = useGetPublicPharmacyQuery(
    profile?.pharmacyId ?? skipToken,
  );
  const outline =
    "cursor-pointer rounded-xl gap-2 hover:bg-brand-soft hover:text-brand-text dark:hover:bg-brand-soft";
  function applyPreset(days: number) {
    const next = presetPeriod(days, today);
    setDraft(next);
    setPeriod(next);
  }
  return (
    <div className="mx-auto w-full min-w-0 max-w-450 space-y-5 pb-8">
      <header className="relative isolate overflow-hidden rounded-3xl border border-sky-200 bg-linear-to-br from-sky-50 via-sky-100 to-cyan-100 p-5 sm:p-8 dark:border-sky-900 dark:from-slate-900 dark:via-sky-950 dark:to-cyan-950/60">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-24 size-72 rounded-full bg-sky-300/40 blur-3xl dark:bg-sky-700/20"
        />
        <div className="relative flex items-center justify-between gap-6">
          <div className="space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/70 px-3 py-1 text-xs font-semibold text-brand-text dark:border-sky-800 dark:bg-slate-900/70">
              <BarChart3 className="size-4" /> INFORMES
            </span>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Tu farmacia en números.
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Conocé la demanda, el rendimiento de tus pedidos y el estado de tu
              inventario para tomar mejores decisiones.
            </p>
          </div>
          <svg
            aria-hidden="true"
            viewBox="0 0 150 120"
            className="hidden w-36 shrink-0 text-brand-text sm:block lg:w-48"
          >
            <rect
              x="7"
              y="10"
              width="136"
              height="104"
              rx="14"
              fill="currentColor"
              opacity=".10"
            />
            <path
              d="M25 93h103M25 93V27"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
              strokeLinecap="round"
            />
            <rect
              x="38"
              y="66"
              width="16"
              height="27"
              rx="4"
              fill="currentColor"
              opacity=".38"
            />
            <rect
              x="62"
              y="50"
              width="16"
              height="43"
              rx="4"
              fill="currentColor"
              opacity=".58"
            />
            <rect
              x="86"
              y="60"
              width="16"
              height="33"
              rx="4"
              fill="currentColor"
              opacity=".45"
            />
            <rect
              x="110"
              y="34"
              width="16"
              height="59"
              rx="4"
              fill="currentColor"
              opacity=".85"
            />
            <path
              d="m38 47 27-13 21 5 37-22"
              stroke="currentColor"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </svg>
        </div>
      </header>
      {profileError ? (
        <section role="alert" className="rounded-2xl border bg-card p-5">
          <p>No pudimos consultar tu perfil.</p>
          <Button
            variant="outline"
            disabled={profileLoading}
            className={cn(outline, "mt-3")}
            onClick={() => void refetchProfile()}
          >
            Reintentar
          </Button>
        </section>
      ) : !profile ? (
        <Skeleton className="h-52 rounded-2xl" />
      ) : !profile.pharmacyId ? (
        <section className="rounded-2xl border bg-card p-6 text-center">
          <h2 className="font-semibold">No tenés una farmacia asignada</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            El informe global administrativo se incorporará en el panel de
            administración.
          </p>
        </section>
      ) : (
        <>
          <form
            className="min-w-0 space-y-4 rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5"
            onSubmit={(event) => {
              event.preventDefault();
              if (valid) setPeriod({ ...draft });
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <CalendarDays className="size-5 text-brand-text" />
                <h2 className="font-semibold">Período del informe</h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  className={outline}
                  disabled={query.isFetching}
                  onClick={() => void query.refetch()}
                >
                  <RefreshCw
                    className={cn("size-4", query.isFetching && "animate-spin")}
                  />{" "}
                  Actualizar
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className={outline}
                  disabled={
                    !report || query.isFetching || dirty || query.isError
                  }
                  onClick={() => {
                    if (report) downloadReport(report);
                  }}
                >
                  <Download className="size-4" /> Exportar CSV
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className={outline}
                  disabled={
                    !report || query.isFetching || dirty || query.isError
                  }
                  onClick={() => {
                    if (
                      report &&
                      !openReportPrint(
                        report,
                        pharmacy?.name ?? `Farmacia ${profile.pharmacyId}`,
                      )
                    )
                      toast.error(
                        "Permití las ventanas emergentes para exportar el PDF.",
                      );
                  }}
                >
                  <FileText className="size-4" /> Exportar PDF
                </Button>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {[7, 30, 90, 365].map((days) => {
                const active =
                  JSON.stringify(draft) ===
                  JSON.stringify(presetPeriod(days, today));
                return (
                  <button
                    key={days}
                    type="button"
                    aria-pressed={active}
                    onClick={() => applyPreset(days)}
                    className={cn(
                      "cursor-pointer rounded-lg border px-3 py-2 text-sm font-medium hover:bg-brand-soft hover:text-brand-text",
                      active && "border-brand/50 bg-brand-soft text-brand-text",
                    )}
                  >
                    {days === 365 ? "Último año" : `Últimos ${days} días`}
                  </button>
                );
              })}
            </div>
            <div className="mf-filter-bar mf-filter-row grid min-w-0 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto] xl:items-end">
              <label className="min-w-0 space-y-1.5 text-sm font-medium">
                <span>Desde</span>
                <Input
                  type="date"
                  min="2000-01-01"
                  max={today}
                  value={draft.dateFrom}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, dateFrom: e.target.value }))
                  }
                  className="w-full min-w-0 rounded-xl"
                  aria-invalid={!valid}
                  required
                />
              </label>
              <label className="min-w-0 space-y-1.5 text-sm font-medium">
                <span>Hasta</span>
                <Input
                  type="date"
                  min={draft.dateFrom || "2000-01-01"}
                  max={today}
                  value={draft.dateTo}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, dateTo: e.target.value }))
                  }
                  className="w-full min-w-0 rounded-xl"
                  aria-invalid={!valid}
                  required
                />
              </label>
              <label className="min-w-0 space-y-1.5 text-sm font-medium">
                <span>Agrupar por</span>
                <select
                  value={draft.groupBy}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      groupBy: e.target.value as ReportGroup,
                    }))
                  }
                  className="h-9 w-full cursor-pointer rounded-xl border border-input bg-background px-3 text-sm"
                >
                  <option value="day">Día</option>
                  <option value="week">Semana</option>
                  <option value="month">Mes</option>
                </select>
              </label>
              <Button
                type="submit"
                disabled={!valid || !dirty}
                className="cursor-pointer rounded-xl bg-brand text-brand-foreground hover:bg-brand-hover"
              >
                Aplicar filtros
              </Button>
            </div>
            {!valid && (
              <p
                role="alert"
                className="text-xs text-red-600 dark:text-red-400"
              >
                Seleccioná fechas válidas hasta hoy, con un máximo de 366 días.
              </p>
            )}
            <p className="flex items-start gap-2 text-xs text-muted-foreground">
              <Info className="size-4 shrink-0" /> El informe agrupa por fecha
              de registro del pedido y compara contra un período anterior de
              igual duración. El inventario muestra existencias actuales.
            </p>
          </form>
          {query.isError && (
            <div
              role="alert"
              className="rounded-2xl border border-destructive/30 bg-card p-5"
            >
              <p className="font-medium">No pudimos actualizar el informe.</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Comprobá que el backend esté actualizado y volvé a intentar.
              </p>
              <Button
                variant="outline"
                onClick={() => void query.refetch()}
                className={cn(outline, "mt-3")}
              >
                Reintentar
              </Button>
            </div>
          )}
          {report ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>
                  Período: {report.period.dateFrom} a {report.period.dateTo} ·
                  Comparación: {report.previousPeriod.dateFrom} a{" "}
                  {report.previousPeriod.dateTo}
                </span>
                <span>
                  {query.isFetching
                    ? "Actualizando…"
                    : `Actualizado ${formatReportTimestamp(report.generatedAt)} (Argentina)`}
                </span>
              </div>
              <ReportDashboard report={report} />
            </>
          ) : (
            !query.isError && (
              <div className="space-y-4" aria-busy="true">
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  {Array.from({ length: 4 }, (_, i) => (
                    <Skeleton key={i} className="h-36 rounded-2xl" />
                  ))}
                </div>
                <Skeleton className="h-80 rounded-2xl" />
              </div>
            )
          )}
        </>
      )}
    </div>
  );
}
export default function ReportsPage() {
  const session = useAppSelector((s) => s.auth.session);
  const generation = useAppSelector((s) => s.auth.generation);
  if (!session || !["PHARMACIST", "ADMIN"].includes(session.user.role ?? ""))
    return <Navigate to="/dashboard" replace />;
  return <ReportsContent key={`${session.user.id}:${generation}`} />;
}
