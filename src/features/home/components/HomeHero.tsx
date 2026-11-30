import type { FormEvent } from "react";

import {
  Search,
  MapPin,
  ChevronDown,
  HeartPulse,
  Store,
  Tags,
  PackageCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import { HomeHeroIllustration } from "./HomeHeroIllustration";

interface HomeHeroProps {
  searchTerm: string;
  onSearchTermChange: (value: string) => void;
  onSearch: () => void;
  location?: string | null;
  onLocationClick?: () => void;
}

const features = [
  {
    icon: Store,
    label: "Farmacias cercanas",
  },
  {
    icon: Tags,
    label: "Compará precios",
  },
  {
    icon: PackageCheck,
    label: "Consultá disponibilidad",
  },
];

export function HomeHero({
  searchTerm,
  onSearchTermChange,
  onSearch,
  location,
  onLocationClick,
}: HomeHeroProps) {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSearch();
  };

  return (
    <section
      className="
        relative isolate overflow-hidden
        rounded-3xl border border-sky-200/70

        bg-linear-to-br
        from-sky-50 via-sky-100 to-cyan-100

        p-5 sm:p-8 lg:p-10

        dark:border-sky-900/50
        dark:from-slate-900
        dark:via-sky-950/70
        dark:to-cyan-950/60
      "
    >
      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute
          -right-20 -top-32 size-96
          rounded-full bg-sky-300/30 blur-3xl
          dark:bg-sky-700/10
        "
      />

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute
          -bottom-40 left-1/3 size-96
          rounded-full bg-cyan-300/20 blur-3xl
          dark:bg-cyan-700/10
        "
      />

      {/* Main content */}
      <div
        className="
          relative grid items-center gap-8
          lg:grid-cols-[minmax(0,1fr)_minmax(0,320px)]
          xl:grid-cols-[minmax(0,1fr)_minmax(0,380px)]
        "
      >
        <div className="min-w-0 space-y-6">
          {/* Brand badge */}
          <div
            className="
              inline-flex items-center gap-2
              rounded-full border border-sky-200
              bg-white/60 px-3 py-1.5
              text-xs font-semibold tracking-wide
              text-brand-text backdrop-blur-sm

              dark:border-sky-800/50
              dark:bg-sky-950/40
            "
          >
            <HeartPulse className="size-4" />
            TU SALUD, MÁS CERCA DE VOS
          </div>

          {/* Title and description */}
          <div className="space-y-4">
            <h1
              className="
                text-3xl font-bold leading-tight
                tracking-tight text-slate-900

                sm:text-4xl xl:text-5xl

                dark:text-slate-100
              "
            >
              Encontrá lo que necesitás,
              <span className="block text-brand-text">cerca de vos.</span>
            </h1>

            <p
              className="
                max-w-xl text-sm leading-relaxed
                text-slate-600 sm:text-base
                dark:text-slate-400
              "
            >
              Encontrá medicamentos, compará precios estimados y descubrí las
              farmacias más cercanas a tu ubicación.
            </p>
          </div>

          {/* Search */}
          <form
            role="search"
            onSubmit={handleSubmit}
            className="
              flex flex-col gap-2
              rounded-2xl border border-sky-200/80
              bg-white p-2 shadow-lg shadow-sky-900/5

              sm:flex-row sm:items-center

              dark:border-slate-700
              dark:bg-slate-900
              dark:shadow-black/10
            "
          >
            <div className="relative min-w-0 flex-1">
              <Search
                className="
                  pointer-events-none absolute
                  left-3 top-1/2 size-5
                  -translate-y-1/2 text-slate-400
                "
                aria-hidden="true"
              />

              <Input
                type="search"
                aria-label="Buscar medicamentos"
                placeholder="¿Qué medicamento estás buscando?"
                value={searchTerm}
                onChange={(event) => onSearchTermChange(event.target.value)}
                className="
                  h-12 rounded-xl border-transparent
                  bg-transparent pl-11 pr-3
                  text-sm shadow-none

                  placeholder:text-slate-400

                  focus-visible:border-transparent
                  focus-visible:ring-brand/30

                  dark:bg-transparent
                  dark:placeholder:text-slate-500
                "
              />
            </div>

            <Button
              type="submit"
              className="
                h-12 cursor-pointer gap-2
                rounded-xl px-6

                bg-brand text-brand-foreground
                hover:bg-brand-hover

                transition-all duration-200
                active:scale-[0.98]
              "
            >
              <Search className="size-4" />
              Buscar
            </Button>
          </form>

          {/* Location */}
          <button
            type="button"
            onClick={onLocationClick}
            disabled={!onLocationClick}
            className="
              inline-flex items-center gap-2
              rounded-md text-sm font-medium
              text-brand-text transition-opacity

              enabled:cursor-pointer
              enabled:hover:opacity-75
              disabled:cursor-default

              focus-visible:outline-2
              focus-visible:outline-brand
            "
          >
            <MapPin className="size-4" />

            {location || "Seleccionar mi ubicación"}

            <ChevronDown className="size-3.5" />
          </button>
        </div>

        {/* Illustration */}
        <div
          className="
            hidden items-center justify-center
            lg:flex
          "
        >
          <HomeHeroIllustration className="max-w-80 xl:max-w-90" />
        </div>
      </div>

      {/* Features */}
      <div
        className="
          relative mt-8 flex flex-wrap
          items-center gap-x-8 gap-y-4
          border-t border-sky-200/80 pt-6

          dark:border-sky-800/40
        "
      >
        {features.map(({ icon: Icon, label }) => (
          <div key={label} className="flex items-center gap-2.5">
            <div
              className="
                flex size-9 shrink-0 items-center
                justify-center rounded-xl
                bg-white/70 text-brand-text

                dark:bg-sky-900/40
              "
            >
              <Icon className="size-4.5" />
            </div>

            <span
              className="
                text-xs font-medium
                text-slate-600 sm:text-sm
                dark:text-slate-400
              "
            >
              {label}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
