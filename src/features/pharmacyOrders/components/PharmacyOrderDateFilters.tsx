import "@/components/common/filters/filter-controls.css";
import { useId, type FormEvent } from "react";

import { CalendarDays } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { cn } from "@/lib/utils";

import type {
  PharmacyOrderDateFilter,
  PharmacyOrderDatePeriod,
} from "../types/pharmacyOrder.types";

import { getPharmacyOrderDateFilter } from "../utils/pharmacyOrderDates";

const periods: {
  value: PharmacyOrderDatePeriod;
  label: string;
}[] = [
  {
    value: "all",
    label: "Todas las fechas",
  },
  {
    value: "today",
    label: "Hoy",
  },
  {
    value: "week",
    label: "Últimos 7 días",
  },
  {
    value: "month",
    label: "Últimos 30 días",
  },
  {
    value: "custom",
    label: "Personalizado",
  },
];

interface Props {
  value: PharmacyOrderDateFilter;

  onChange: (value: PharmacyOrderDateFilter) => void;
}

export function PharmacyOrderDateFilters({ value, onChange }: Props) {
  const group = useId();

  function applyCustomRange(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;

    const data = new FormData(form);

    const dateFrom = String(data.get("dateFrom") ?? "");

    const dateTo = String(data.get("dateTo") ?? "");

    if (!dateFrom || !dateTo) return;

    const endInput = form.elements.namedItem("dateTo") as HTMLInputElement;

    if (dateFrom > dateTo) {
      endInput.setCustomValidity(
        "La fecha final no puede ser anterior a la inicial.",
      );

      endInput.reportValidity();

      return;
    }

    onChange({
      period: "custom",
      dateFrom,
      dateTo,
    });
  }

  return (
    <fieldset
      className="
        min-w-0 space-y-3

        border-t border-border/70
        px-1 py-4
      "
    >
      <legend className="sr-only">Fecha del pedido</legend>

      <div className="flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-sm font-semibold">
          <CalendarDays className="size-4 text-brand-text" />
          Fecha del pedido
        </h3>

        {value.period !== "all" && (
          <button
            type="button"
            onClick={() => onChange({ period: "all" })}
            className="
              cursor-pointer text-xs
              font-medium text-brand-text
              hover:underline
            "
          >
            Limpiar
          </button>
        )}
      </div>

      {/* Date presets */}

      <div className="space-y-1">
        {periods.map((period) => {
          const selected = value.period === period.value;

          return (
            <label
              key={period.value}
              className={cn(
                `
                  flex cursor-pointer
                  items-center gap-2.5

                  rounded-lg px-2 py-2

                  transition-colors
                  hover:bg-brand-soft
                `,

                selected && "bg-brand-soft",
              )}
            >
              <input
                type="radio"
                name={group}
                value={period.value}
                checked={selected}
                onChange={() =>
                  onChange(getPharmacyOrderDateFilter(period.value))
                }
                className="peer sr-only"
              />

              <span
                aria-hidden="true"
                className="
                  flex size-4 shrink-0
                  items-center justify-center

                  rounded-full border
                  border-slate-300 bg-white

                  peer-checked:border-brand

                  peer-focus-visible:ring-2
                  peer-focus-visible:ring-brand/50

                  dark:border-slate-600
                  dark:bg-slate-800
                "
              >
                {selected && <span className="size-2 rounded-full bg-brand" />}
              </span>

              <span
                className={cn(
                  "min-w-0 flex-1 text-sm",

                  selected
                    ? "font-medium text-brand-text"
                    : "text-slate-600 dark:text-slate-300",
                )}
              >
                {period.label}
              </span>
            </label>
          );
        })}
      </div>

      {/* Custom range */}

      {value.period === "custom" && (
        <form
          key={`${value.dateFrom ?? ""}:${value.dateTo ?? ""}`}
          onSubmit={applyCustomRange}
          onChange={(event) => {
            const input = event.currentTarget.elements.namedItem(
              "dateTo",
            ) as HTMLInputElement;

            input.setCustomValidity("");
          }}
          className="mf-filter-bar 
            space-y-3 rounded-xl
            border border-slate-200
            bg-white p-3

            dark:border-slate-800
            dark:bg-slate-900
          "
        >
          <div className="space-y-1.5">
            <label htmlFor={`${group}-from`} className="text-xs font-medium">
              Desde
            </label>

            <Input
              id={`${group}-from`}
              name="dateFrom"
              type="date"
              required
              defaultValue={value.dateFrom}
              className="
                h-10 min-w-0 cursor-pointer
                rounded-xl

                focus-visible:border-brand
                focus-visible:ring-brand/20

                dark:scheme-dark
              "
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor={`${group}-to`} className="text-xs font-medium">
              Hasta
            </label>

            <Input
              id={`${group}-to`}
              name="dateTo"
              type="date"
              required
              defaultValue={value.dateTo}
              className="
                h-10 min-w-0 cursor-pointer
                rounded-xl

                focus-visible:border-brand
                focus-visible:ring-brand/20

                dark:scheme-dark
              "
            />
          </div>

          <Button
            type="submit"
            className="
              h-9 w-full cursor-pointer
              rounded-xl

              bg-brand text-brand-foreground
              hover:bg-brand-hover
            "
          >
            Aplicar fechas
          </Button>
        </form>
      )}
    </fieldset>
  );
}
