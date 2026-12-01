import { TrendingDown, TrendingUp, Store, type LucideIcon } from "lucide-react";

import { priceToCents } from "@/features/cart/priceToCents";

import { formatPriceFromCents } from "@/lib/formatters";

import type { ProductAvailability } from "../catalogApi";

interface ProductPriceSummaryProps {
  pharmacies: readonly ProductAvailability[];
}

interface SummaryItemProps {
  icon: LucideIcon;
  label: string;
  value: string;
}

function SummaryItem({ icon: Icon, label, value }: SummaryItemProps) {
  return (
    <div
      className="
        flex min-w-0 flex-col gap-3
        rounded-2xl border border-slate-200
        bg-white p-4 shadow-sm

        sm:flex-row sm:items-center sm:p-5

        dark:border-slate-800
        dark:bg-slate-900
      "
    >
      <div
        className="
          flex size-11 shrink-0 items-center
          justify-center rounded-xl
          bg-brand-soft text-brand-text
        "
      >
        <Icon className="size-5" />
      </div>

      <div className="min-w-0 space-y-1">
        <p className="text-xs text-muted-foreground">{label}</p>

        <p className="text-lg font-bold sm:text-xl">{value}</p>
      </div>
    </div>
  );
}

export function ProductPriceSummary({ pharmacies }: ProductPriceSummaryProps) {
  const available = pharmacies.filter((item) => item.available);

  const prices = available
    .map((item) => priceToCents(item.price))
    .filter((price): price is number => price !== null);

  const minPrice = prices.length > 0 ? Math.min(...prices) : null;

  const maxPrice = prices.length > 0 ? Math.max(...prices) : null;

  const pharmacyCount = new Set(available.map((item) => item.pharmacy.id)).size;

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      <SummaryItem
        icon={TrendingDown}
        label="Menor precio"
        value={
          minPrice !== null ? formatPriceFromCents(minPrice) : "Sin información"
        }
      />

      <SummaryItem
        icon={TrendingUp}
        label="Mayor precio"
        value={
          maxPrice !== null ? formatPriceFromCents(maxPrice) : "Sin información"
        }
      />

      <SummaryItem
        icon={Store}
        label="Farmacias con disponibilidad"
        value={String(pharmacyCount)}
      />
    </div>
  );
}
