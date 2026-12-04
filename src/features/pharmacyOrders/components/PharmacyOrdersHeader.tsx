import { ClipboardList } from "lucide-react";

import { PharmacyOrdersIllustration } from "./PharmacyOrdersIllustration";

export function PharmacyOrdersHeader() {
  return (
    <section
      className="
        relative isolate flex min-w-0
        items-center justify-between gap-4
        overflow-hidden rounded-3xl

        border border-sky-200

        bg-linear-to-br
        from-sky-50 via-sky-100 to-cyan-100

        px-5 py-7 sm:px-9 sm:py-9

        dark:border-sky-900
        dark:from-slate-900
        dark:via-sky-950
        dark:to-cyan-950/60
      "
    >
      {/* Decorative background */}

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute
          -right-12 -top-24 size-72

          rounded-full bg-sky-300/40 blur-3xl

          dark:bg-sky-700/20
        "
      />

      <div
        aria-hidden="true"
        className="
          pointer-events-none absolute
          -bottom-24 left-1/3 size-64

          rounded-full bg-cyan-300/30 blur-3xl

          dark:bg-cyan-700/10
        "
      />

      {/* Content */}

      <div className="relative min-w-0 space-y-3">
        <span
          className="
            inline-flex items-center gap-2

            rounded-full border border-sky-200
            bg-white/70 px-3 py-1

            text-xs font-semibold tracking-wide
            text-brand-text

            dark:border-sky-800
            dark:bg-slate-900/70
          "
        >
          <ClipboardList className="size-3.5" />
          GESTIÓN DE PEDIDOS
        </span>

        <h1
          aria-label="Gestión de pedidos"
          className="
            text-3xl font-bold tracking-tight
            text-slate-900 sm:text-4xl

            dark:text-slate-100
          "
        >
          Organizá tus pedidos,
          <span className="block text-brand-text">simplificá tu atención.</span>
        </h1>

        <p
          className="
            max-w-xl text-sm leading-relaxed
            text-slate-600 sm:text-base

            dark:text-slate-300
          "
        >
          Administrá las reservas de tus clientes, actualizá su estado y
          organizá las entregas de tu farmacia desde un único lugar.
        </p>
      </div>

      {/* Illustration */}

      <PharmacyOrdersIllustration className="relative hidden size-40 shrink-0 sm:block" />
    </section>
  );
}
