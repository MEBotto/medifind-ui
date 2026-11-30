import { ShieldCheck, Sparkles, CheckCircle2 } from "lucide-react";

const features = [
  "Obra social o prepaga",
  "Plan de cobertura",
  "Descuentos personalizados",
];

export function HomeUpcomingCoverage() {
  return (
    <div
      className="
        relative isolate overflow-hidden
        rounded-2xl border border-sky-200/80
        bg-linear-to-br from-sky-50 to-cyan-50
        p-5 sm:p-6

        dark:border-sky-900/60
        dark:from-sky-950/40
        dark:to-cyan-950/30
      "
    >
      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute
          -right-16 -top-16 -z-10
          size-56 rounded-full
          bg-sky-200/40 blur-3xl

          dark:bg-sky-800/15
        "
      />

      <div
        className="
          flex flex-col items-start gap-4
          sm:flex-row sm:gap-5
        "
      >
        {/* Coverage icon */}
        <div
          className="
            flex size-16 shrink-0
            items-center justify-center
            rounded-2xl border border-sky-100
            bg-white text-brand-text
            shadow-sm

            dark:border-sky-900/60
            dark:bg-sky-950/60
          "
        >
          <ShieldCheck
            className="size-8"
            strokeWidth={1.7}
            aria-hidden="true"
          />
        </div>

        {/* Content */}
        <div className="min-w-0 flex-1 space-y-3">
          {/* Upcoming label */}
          <div
            className="
              inline-flex items-center gap-1.5
              rounded-full bg-brand-soft
              px-3 py-1

              text-[10px] font-semibold
              uppercase tracking-wider
              text-brand-text
            "
          >
            <Sparkles className="size-3.5" aria-hidden="true" />
            Próximamente
          </div>

          {/* Title and description */}
          <div className="space-y-2">
            <h3
              className="
                text-lg font-bold tracking-tight
                text-slate-900 sm:text-xl
                dark:text-slate-100
              "
            >
              Tu cobertura médica, integrada.
            </h3>

            <p
              className="
                max-w-3xl text-sm leading-relaxed
                text-slate-600 dark:text-slate-400
              "
            >
              Podrás registrar tu obra social o prepaga y tu plan para consultar
              los descuentos correspondientes y conocer cuánto podrías pagar por
              tus medicamentos.
            </p>
          </div>

          {/* Upcoming features */}
          <ul className="flex flex-wrap gap-x-5 gap-y-2 pt-1">
            {features.map((feature) => (
              <li
                key={feature}
                className="
                  flex items-center gap-1.5
                  text-xs font-medium
                  text-brand-text
                "
              >
                <CheckCircle2
                  className="size-4 shrink-0"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />

                {feature}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
