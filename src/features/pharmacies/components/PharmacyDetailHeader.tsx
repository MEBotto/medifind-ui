import { useEffect, useState } from "react";
import {
  Store,
  MapPin,
  Clock,
  Phone,
  Navigation,
  Package,
  CircleCheck,
  CircleX,
  Mail,
  MessageCircle,
  Globe,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatDistance } from "@/lib/formatters";
import { PharmacyFavoriteButton } from "./PharmacyFavoriteButton";
import { PharmacyPublicHours } from "./PharmacyPublicHours";
import { PharmacyBrandImage } from "./PharmacyBrandImage";
import { useFavoritePharmacies } from "@/features/favorites/hooks/useFavoritePharmacies";
import { useGetPublicPharmacyScheduleQuery } from "../publicPharmacyApi";
import {
  argentinaScheduleNow,
  containsTime,
  dutyKnown,
  scheduleMonthArgs,
  todayScheduleLabel,
} from "../utils/publicSchedule";
import type { PharmacyCardData } from "../types/pharmacy.types";
interface PharmacyDetailHeaderProps {
  pharmacy: PharmacyCardData;
  productsCount: number;
}
function PharmacyInformation({
  icon: Icon,
  label,
  value,
  detail,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  detail?: string;
}) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-text">
        <Icon className="size-5" strokeWidth={1.8} />
      </div>
      <div className="min-w-0 space-y-1">
        <p className="text-xs text-muted-foreground">{label}</p>
        <p className="wrap-anywhere text-sm font-medium">{value}</p>
        {detail && <p className="text-xs text-muted-foreground">{detail}</p>}
      </div>
    </div>
  );
}
function safeWebsite(value?: string | null) {
  try {
    if (!value) return null;
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) &&
      url.hostname &&
      !url.username &&
      !url.password
      ? url.href
      : null;
  } catch {
    return null;
  }
}
export function PharmacyDetailHeader({
  pharmacy,
  productsCount,
}: PharmacyDetailHeaderProps) {
  const { isFavorite, isPending, isLoading, toggleFavorite } =
    useFavoritePharmacies();
  const [localNow, setLocalNow] = useState(argentinaScheduleNow);
  useEffect(() => {
    const timer = window.setInterval(
      () => setLocalNow(argentinaScheduleNow()),
      30_000,
    );
    return () => window.clearInterval(timer);
  }, []);
  const schedule = useGetPublicPharmacyScheduleQuery(
    scheduleMonthArgs(pharmacy.id, localNow.date.slice(0, 7)),
    {
      pollingInterval: 60_000,
      refetchOnMountOrArgChange: true,
      refetchOnFocus: true,
      refetchOnReconnect: true,
    },
  );
  const currentMonth = schedule.currentData;
  const today = currentMonth?.days.find((day) => day.date === localNow.date);
  const known = !!currentMonth && dutyKnown(currentMonth, localNow.date);
  const onDuty =
    today && known
      ? containsTime(today.dutyIntervals, localNow.time)
      : pharmacy.onDuty;
  const isOpen =
    today && known
      ? containsTime(today.intervals, localNow.time)
      : pharmacy.isOpen;
  const hours =
    schedule.isFetching && !today
      ? "Consultando horario…"
      : todayScheduleLabel(today, known, !!onDuty);
  const nextOpening = today?.intervals.find(
    (i) => i.opensAt > localNow.time,
  )?.opensAt;
  const hoursDetail = onDuty
    ? "De turno ahora"
    : !known && today
      ? "Guardias sin confirmar"
      : today && isOpen
        ? today.special
          ? "Abierta ahora · Horario especial"
          : "Abierta ahora"
        : today && nextOpening
          ? `Cerrada · Abre a las ${nextOpening}`
          : today?.special
            ? "Horario especial"
            : undefined;
  const distance = formatDistance(pharmacy.distanceKm);
  const hasCoordinates =
    typeof pharmacy.lat === "number" &&
    typeof pharmacy.lng === "number" &&
    Number.isFinite(pharmacy.lat) &&
    Number.isFinite(pharmacy.lng);
  const destination = hasCoordinates
    ? `${pharmacy.lat},${pharmacy.lng}`
    : pharmacy.address
      ? `${pharmacy.name}, ${pharmacy.address}`
      : null;
  const directionsUrl = destination
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(destination)}`
    : null;
  const phone = pharmacy.phone?.trim();
  const phoneDigits = phone?.replace(/[^\d+]/g, "");
  const email =
    pharmacy.commercialEmail &&
    /^[^\s@?&#]+@[^\s@?&#]+\.[^\s@?&#]+$/.test(pharmacy.commercialEmail)
      ? pharmacy.commercialEmail
      : null;
  const whatsapp =
    pharmacy.whatsapp && /^[1-9]\d{6,14}$/.test(pharmacy.whatsapp)
      ? pharmacy.whatsapp
      : null;
  const website = safeWebsite(pharmacy.website);
  const action =
    "h-11 cursor-pointer flex-1 gap-2 rounded-xl border-brand/30 px-5 text-brand-text hover:bg-brand-soft hover:text-brand-text sm:flex-none";
  return (
    <section className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
      {/* The cover is the background of the entire identity hero. */}
      <div
        className={cn(
          "relative isolate flex items-center overflow-hidden border-b border-sky-200/60 bg-linear-to-br from-sky-50 via-sky-100 to-cyan-100 px-5 py-7 sm:px-8 sm:py-9 dark:border-sky-900/50 dark:from-slate-900 dark:via-sky-950/70 dark:to-cyan-950/60",
          pharmacy.coverUrl &&
            "min-h-56 sm:min-h-64 lg:min-h-[clamp(18rem,23vw,26rem)]",
        )}
      >
        {pharmacy.coverUrl && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10"
          >
            <PharmacyBrandImage
              path={pharmacy.coverUrl}
              alt=""
              type="cover"
              className="h-full w-full rounded-none bg-transparent"
              imageClassName="object-cover object-center"
            />
            <div className="absolute inset-0 bg-white/40 sm:bg-transparent sm:bg-linear-to-r sm:from-white/80 sm:via-white/35 sm:to-white/5 dark:bg-slate-950/50 dark:sm:bg-transparent dark:sm:from-slate-950/85 dark:sm:via-slate-950/40 dark:sm:to-slate-950/10" />
          </div>
        )}

        <div className="relative z-10 flex w-full min-w-0 max-w-4xl flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-6">
          <PharmacyBrandImage
            path={pharmacy.logoUrl}
            alt={`Logo de ${pharmacy.name}`}
            className="size-20 rounded-2xl border-4 border-white shadow-md sm:size-28 sm:rounded-3xl dark:border-slate-800"
          />
          <div className="min-w-0 flex-1 space-y-2 sm:space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="outline"
                className="rounded-full border-transparent bg-brand-soft text-brand-text"
              >
                <Store className="size-3.5!" />
                Farmacia
              </Badge>
              {typeof isOpen === "boolean" && (
                <Badge
                  variant="outline"
                  className={cn(
                    "gap-1.5 rounded-full border-transparent",
                    isOpen
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400"
                      : "bg-red-100 text-red-700 dark:bg-red-950/60 dark:text-red-400",
                  )}
                >
                  {isOpen ? (
                    <CircleCheck className="size-3.5!" />
                  ) : (
                    <CircleX className="size-3.5!" />
                  )}
                  {isOpen ? "Abierta ahora" : "Cerrada"}
                </Badge>
              )}
              {onDuty && (
                <Badge
                  variant="outline"
                  className="rounded-full border-transparent bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400"
                >
                  <Clock className="size-3.5!" />
                  De turno
                </Badge>
              )}
            </div>
            <h1 className="wrap-anywhere text-xl font-bold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl dark:text-slate-100">
              {pharmacy.name}
            </h1>
            <div className="flex items-start gap-2 text-sm text-slate-700 sm:text-base dark:text-slate-200">
              <MapPin className="mt-0.5 size-4 shrink-0 text-brand-text" />
              <span className="wrap-anywhere">
                {pharmacy.address || "Dirección no informada"}
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className="space-y-6 p-5 sm:p-6">
        {pharmacy.description && (
          <div className="space-y-2">
            <h2 className="font-semibold">Sobre la farmacia</h2>
            <p className="wrap-anywhere whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
              {pharmacy.description}
            </p>
          </div>
        )}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <PharmacyInformation
            icon={Clock}
            label="Horario de hoy"
            value={hours}
            detail={hoursDetail}
          />
          <PharmacyInformation
            icon={MapPin}
            label="Distancia"
            value={distance || "No disponible"}
          />
          <PharmacyInformation
            icon={Phone}
            label="Teléfono"
            value={phone || "No informado"}
          />
          <PharmacyInformation
            icon={Package}
            label="Catálogo de productos"
            value={`${productsCount} ${productsCount === 1 ? "publicación" : "publicaciones"}`}
          />
          {email && (
            <PharmacyInformation
              icon={Mail}
              label="Correo comercial"
              value={email}
            />
          )}
        </div>
        <PharmacyPublicHours
          key={pharmacy.id}
          pharmacy={pharmacy}
          today={localNow.date}
          currentMonth={currentMonth}
          currentLoading={schedule.isFetching}
          currentError={schedule.isError}
          retryCurrent={() => void schedule.refetch()}
        />
        <div className="flex flex-wrap items-center gap-3 border-t border-border/60 pt-5">
          {phoneDigits && (
            <Button asChild variant="outline" className={action}>
              <a href={`tel:${phoneDigits}`}>
                <Phone className="size-4" />
                Contactar
              </a>
            </Button>
          )}
          {whatsapp && (
            <Button asChild variant="outline" className={action}>
              <a
                href={`https://wa.me/${whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle className="size-4" />
                WhatsApp
              </a>
            </Button>
          )}
          {email && (
            <Button asChild variant="outline" className={action}>
              <a href={`mailto:${encodeURIComponent(email)}`}>
                <Mail className="size-4" />
                Correo
              </a>
            </Button>
          )}
          {website && (
            <Button asChild variant="outline" className={action}>
              <a href={website} target="_blank" rel="noopener noreferrer">
                <Globe className="size-4" />
                Sitio web
              </a>
            </Button>
          )}
          {directionsUrl && (
            <Button
              asChild
              className="h-11 cursor-pointer flex-1 gap-2 rounded-xl bg-brand px-5 text-brand-foreground hover:bg-brand-hover sm:flex-none"
            >
              <a href={directionsUrl} target="_blank" rel="noopener noreferrer">
                <Navigation className="size-4" />
                Cómo llegar
              </a>
            </Button>
          )}
          <PharmacyFavoriteButton
            pharmacyName={pharmacy.name}
            isFavorite={isFavorite(pharmacy.id)}
            isLoading={isLoading || isPending(pharmacy.id)}
            onClick={() => void toggleFavorite(pharmacy.id)}
            variant="button"
            className="flex-1 sm:flex-none"
          />
        </div>
      </div>
    </section>
  );
}
