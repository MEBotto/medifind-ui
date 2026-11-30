import {
  Search,
  Store,
  ShoppingBag,
  Info,
  type LucideIcon,
} from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

import { HomeUpcomingCoverage } from "./HomeUpcomingCoverage";

interface HowItWorksStep {
  id: string;
  number: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

const steps: HowItWorksStep[] = [
  {
    id: "search",
    number: "01",
    title: "Buscá tu producto",
    description:
      "Encontrá medicamentos y productos de farmacia desde un solo lugar.",
    icon: Search,
  },
  {
    id: "compare",
    number: "02",
    title: "Compará farmacias",
    description:
      "Consultá disponibilidad, cercanía y precios estimados para elegir la mejor opción.",
    icon: Store,
  },
  {
    id: "order",
    number: "03",
    title: "Realizá tu pedido",
    description:
      "Elegí la farmacia que más te convenga y gestioná tu pedido de forma sencilla.",
    icon: ShoppingBag,
  },
];

export function HomeHowItWorks() {
  return (
    <section
      aria-labelledby="how-it-works-title"
      className="
        relative isolate overflow-hidden
        rounded-3xl border border-slate-200
        bg-linear-to-br from-white to-sky-50/70
        px-5 py-8 sm:px-8 sm:py-10

        dark:border-slate-800
        dark:from-slate-900
        dark:to-sky-950/30
      "
    >
      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute
          -right-24 -top-24 -z-10
          size-64 rounded-full
          bg-sky-200/30 blur-3xl
          dark:bg-sky-800/10
        "
      />

      {/* Section header */}
      <div className="mb-8 space-y-2 text-center">
        <h2
          id="how-it-works-title"
          className="
            text-xl font-bold tracking-tight
            text-slate-900 sm:text-2xl
            dark:text-slate-100
          "
        >
          ¿Cómo funciona MediFind?
        </h2>

        <p className="text-sm text-muted-foreground sm:text-base">
          Encontrá lo que necesitás en tres simples pasos.
        </p>
      </div>

      {/* Steps */}
      <ol className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {steps.map((step) => {
          const Icon = step.icon;

          return (
            <li key={step.id} className="min-w-0">
              <Card
                className="
                  group h-full gap-0 rounded-2xl
                  border-slate-200 bg-white py-0
                  shadow-sm

                  transition-all duration-300
                  hover:-translate-y-1
                  hover:border-sky-300
                  hover:shadow-md

                  dark:border-slate-800
                  dark:bg-slate-900
                  dark:hover:border-sky-800

                  motion-reduce:transform-none
                  motion-reduce:transition-none
                "
              >
                <CardContent
                  className="
                    flex h-full flex-col
                    gap-4 p-5 sm:p-6
                  "
                >
                  {/* Step icon and number */}
                  <div className="flex items-center justify-between">
                    <div
                      className="
                        flex size-14 items-center
                        justify-center rounded-2xl
                        bg-brand-soft text-brand-text

                        transition-transform duration-300
                        group-hover:scale-105
                        motion-reduce:transform-none
                      "
                    >
                      <Icon
                        className="size-7"
                        strokeWidth={1.7}
                        aria-hidden="true"
                      />
                    </div>

                    <span
                      aria-hidden="true"
                      className="
                        select-none text-3xl
                        font-bold tracking-tight
                        text-slate-200

                        transition-colors duration-300
                        group-hover:text-brand/30

                        dark:text-slate-700
                      "
                    >
                      {step.number}
                    </span>
                  </div>

                  {/* Step information */}
                  <div className="space-y-2">
                    <h3
                      className="
                        text-base font-semibold
                        text-slate-900
                        dark:text-slate-100
                      "
                    >
                      {step.title}
                    </h3>

                    <p
                      className="
                        text-sm leading-relaxed
                        text-slate-500
                        dark:text-slate-400
                      "
                    >
                      {step.description}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </li>
          );
        })}
      </ol>

      {/* Upcoming medical coverage feature */}
      <div className="mt-6">
        <HomeUpcomingCoverage />
      </div>

      {/* Estimated prices disclaimer */}
      <div
        className="
          mt-6 flex items-start
          justify-center gap-2
          text-xs leading-relaxed
          text-muted-foreground
        "
      >
        <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />

        <p>
          Los precios publicados corresponden al precio de venta al público sin
          cobertura médica. El importe final puede variar según los descuentos y
          beneficios de tu obra social o prepaga.
        </p>
      </div>
    </section>
  );
}
