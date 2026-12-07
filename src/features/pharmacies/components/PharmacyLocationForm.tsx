import { lazy, Suspense, useState } from "react";
import { MapPin, Info, ExternalLink, LocateFixed, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  useUpdateMyPharmacyLocationMutation,
  type PharmacyCommercial,
  type PharmacyOwner,
} from "../myPharmacyApi";
import { usePharmacySection } from "../hooks/usePharmacySection";
import { parseCoordinates } from "../utils/scheduleForms";
import { PharmacySectionActions } from "./PharmacySectionActions";
const Map = lazy(() => import("./PharmacyLocationMap"));
const values = (p: PharmacyCommercial) => ({
  address: p.address ?? "",
  lat: p.lat == null ? "" : String(p.lat),
  lng: p.lng == null ? "" : String(p.lng),
});
export function PharmacyLocationForm({
  owner,
  pharmacy,
  active,
  refresh,
}: {
  owner: PharmacyOwner;
  pharmacy: PharmacyCommercial;
  active: boolean;
  refresh: () => Promise<void>;
}) {
  const s = usePharmacySection(owner, values(pharmacy), refresh);
  const [mutate] = useUpdateMyPharmacyLocationMutation();
  const [attempted, setAttempted] = useState(false);
  const [touched, setTouched] = useState(false);
  const coords = parseCoordinates(s.draft.lat, s.draft.lng);
  const position =
    coords && coords.lat !== null && coords.lng !== null
      ? { lat: coords.lat, lng: coords.lng }
      : null;
  const address = s.draft.address.trim();
  const addressError = address.length < 2 || address.length > 500;
  const showErrors = attempted || touched;
  const destination = position ? `${position.lat},${position.lng}` : address;
  const mapUrl = destination
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(destination)}`
    : null;
  return (
    <form
      noValidate
      className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-6 space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        setAttempted(true);
        if (addressError || !coords) return;
        void s.save(async () =>
          values(
            await mutate({ owner, body: { address, ...coords } }).unwrap(),
          ),
        );
      }}
    >
      <div>
        <h2 className="flex items-center gap-2 font-semibold">
          <MapPin className="size-5 text-brand-text" />
          Dirección y ubicación
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Elegí dónde está tu farmacia para que aparezca correctamente en las
          búsquedas.
        </p>
      </div>
      <fieldset disabled={s.busy} className="space-y-4 min-w-0">
        <div className="space-y-1.5">
          <label htmlFor="pharmacy-address" className="text-sm font-medium">
            Dirección completa *
          </label>
          <Input
            id="pharmacy-address"
            placeholder="Ej. San Martín 123, San Nicolás, Buenos Aires..."
            className="rounded-xl placeholder:text-slate-400! dark:placeholder:text-slate-500!"
            maxLength={500}
            value={s.draft.address}
            aria-invalid={showErrors && addressError}
            onChange={(e) => {
              s.setDraft((d) => ({ ...d, address: e.target.value }));
              setTouched(true);
            }}
          />
          {showErrors && addressError && (
            <p className="text-xs text-red-600 dark:text-red-400">
              Ingresá una dirección de entre 2 y 500 caracteres.
            </p>
          )}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {(["lat", "lng"] as const).map((key) => (
            <div key={key} className="space-y-1.5">
              <label
                htmlFor={`pharmacy-${key}`}
                className="text-sm font-medium"
              >
                {key === "lat" ? "Latitud" : "Longitud"}
              </label>
              <Input
                id={`pharmacy-${key}`}
                inputMode="decimal"
                placeholder={
                  key === "lat" ? "Ej. -33.123456..." : "Ej. -60.123456..."
                }
                className="rounded-xl placeholder:text-slate-400! dark:placeholder:text-slate-500!"
                value={s.draft[key]}
                aria-invalid={showErrors && !coords}
                onChange={(e) => {
                  s.setDraft((d) => ({ ...d, [key]: e.target.value }));
                  setTouched(true);
                }}
              />
            </div>
          ))}
        </div>
        {showErrors && !coords && (
          <p role="alert" className="text-xs text-red-600 dark:text-red-400">
            Ingresá ambas coordenadas válidas (latitud −90 a 90, longitud −180 a
            180) o dejá ambas vacías.
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-medium flex items-center gap-2">
            <LocateFixed className="size-4 text-brand-text" />
            {position
              ? "Ubicación seleccionada"
              : "Seleccioná un punto en el mapa"}
          </p>
          <div className="flex flex-wrap gap-2">
            {mapUrl && (
              <Button
                asChild
                variant="outline"
                size="sm"
                className="cursor-pointer rounded-lg gap-2"
              >
                <a href={mapUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="size-4" />
                  Ver en Google Maps
                </a>
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={!s.draft.lat && !s.draft.lng}
              className="cursor-pointer rounded-lg gap-2"
              onClick={() => s.setDraft((d) => ({ ...d, lat: "", lng: "" }))}
            >
              <X className="size-4" />
              Quitar marcador
            </Button>
          </div>
        </div>
        {active && (
          <Suspense
            fallback={
              <div
                className="h-64 sm:h-80 rounded-xl bg-muted animate-pulse"
                aria-label="Cargando mapa"
              />
            }
          >
            <Map
              position={position}
              disabled={s.busy}
              onSelect={(p) => {
                s.setDraft((d) => ({
                  ...d,
                  lat: String(Math.round(p.lat * 1e6) / 1e6),
                  lng: String(Math.round(p.lng * 1e6) / 1e6),
                }));
                setTouched(true);
              }}
            />
          </Suspense>
        )}
        <p className="text-xs text-muted-foreground">
          Hacé clic en el mapa o arrastrá el marcador. La dirección se escribe
          manualmente; comprobá que coincida con las coordenadas.
        </p>
      </fieldset>
      <div className="flex items-start gap-2 rounded-xl bg-brand-soft p-3 text-xs text-brand-text">
        <Info className="size-4 shrink-0" />
        Si quitás las coordenadas, la dirección seguirá visible, pero no se
        podrá calcular la distancia hasta la farmacia.
      </div>
      <PharmacySectionActions
        {...s}
        onReset={() => {
          s.reset();
          setAttempted(false);
          setTouched(false);
        }}
        onReload={() => void s.reload()}
      />
    </form>
  );
}
