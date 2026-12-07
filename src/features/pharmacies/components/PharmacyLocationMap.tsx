import { useEffect, useRef, useState } from "react";
import * as L from "leaflet";
import "leaflet/dist/leaflet.css";

type Position = { lat: number; lng: number };
const pin = L.divIcon({
  className: "",
  html: '<span style="display:block;width:26px;height:26px;border-radius:50% 50% 50% 0;background:#147ba8;border:3px solid white;box-shadow:0 2px 6px #0006;transform:rotate(-45deg)"><span style="display:block;width:7px;height:7px;background:white;border-radius:50%;margin:7px"></span></span>',
  iconSize: [26, 26],
  iconAnchor: [13, 26],
});
export default function PharmacyLocationMap({
  position,
  onSelect,
  disabled,
}: {
  position: Position | null;
  onSelect: (p: Position) => void;
  disabled: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const marker = useRef<L.Marker | null>(null);
  const latest = useRef({ onSelect, disabled });
  const [tileError, setTileError] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    latest.current = { onSelect, disabled };
  }, [onSelect, disabled]);
  useEffect(() => {
    if (!host.current) return;
    const instance = L.map(host.current, {
      scrollWheelZoom: false,
      maxZoom: 19,
      minZoom: 2,
      worldCopyJump: true,
    }).setView([-34.6, -60.5], 6);
    map.current = instance;
    const tiles = L.tileLayer(
      "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      {
        maxZoom: 19,
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
      },
    ).addTo(instance);
    tiles.on("tileerror", () => setTileError(true));
    instance.on("click", (e: L.LeafletMouseEvent) => {
      if (!latest.current.disabled) {
        const p = e.latlng.wrap();
        latest.current.onSelect({ lat: p.lat, lng: p.lng });
      }
    });
    const observer = new ResizeObserver(() =>
      instance.invalidateSize({ pan: false }),
    );
    observer.observe(host.current);
    return () => {
      observer.disconnect();
      instance.remove();
      marker.current = null;
      map.current = null;
    };
  }, [retry]);
  const lat = position?.lat,
    lng = position?.lng;
  useEffect(() => {
    const instance = map.current;
    if (!instance) return;
    if (lat === undefined || lng === undefined) {
      marker.current?.remove();
      marker.current = null;
      return;
    }
    // Web Mercator does not display the poles. Manual coordinate entry remains available.
    const shownLat = Math.max(-85.05112878, Math.min(85.05112878, lat));
    const point: L.LatLngTuple = [shownLat, lng];
    if (!marker.current) {
      const m = L.marker(point, {
        icon: pin,
        draggable: true,
        title: "Ubicación de la farmacia",
        alt: "Ubicación de la farmacia",
      }).addTo(instance);
      m.on("dragend", () => {
        if (!latest.current.disabled) {
          const p = m.getLatLng().wrap();
          latest.current.onSelect({ lat: p.lat, lng: p.lng });
        }
      });
      marker.current = m;
      instance.setView(point, 16);
    } else {
      marker.current.setLatLng(point);
      if (!instance.getBounds().contains(point)) instance.panTo(point);
    }
  }, [lat, lng, retry]);
  useEffect(() => {
    if (disabled) marker.current?.dragging?.disable();
    else marker.current?.dragging?.enable();
  }, [disabled, lat, lng, retry]);
  return (
    <div className="space-y-2">
      <div
        ref={host}
        aria-label="Mapa interactivo para seleccionar la farmacia"
        className="relative isolate z-0 h-64 sm:h-80 w-full rounded-xl border border-border bg-slate-100 dark:bg-slate-800"
      />
      {tileError && (
        <div
          role="status"
          className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground"
        >
          No se pudieron cargar algunos sectores del mapa. Podés ingresar las
          coordenadas manualmente.
          <button
            type="button"
            className="cursor-pointer underline text-brand-text"
            onClick={() => {
              setTileError(false);
              setRetry((n) => n + 1);
            }}
          >
            Reintentar mapa
          </button>
        </div>
      )}
    </div>
  );
}
