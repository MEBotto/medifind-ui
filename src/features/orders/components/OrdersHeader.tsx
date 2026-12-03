import { ShoppingBag } from "lucide-react";
export function OrdersHeader() {
  return (
    <section className="relative isolate flex min-w-0 items-center justify-between gap-4 overflow-hidden rounded-3xl border border-sky-200 bg-linear-to-br from-sky-50 via-sky-100 to-cyan-100 px-5 py-7 sm:px-9 sm:py-9 dark:border-sky-900 dark:from-slate-900 dark:via-sky-950 dark:to-cyan-950/60">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-24 size-72 rounded-full bg-sky-300/40 blur-3xl dark:bg-sky-700/20"
      />
      <div className="relative min-w-0 space-y-3">
        <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/70 px-3 py-1 text-xs font-semibold tracking-wide text-brand-text dark:border-sky-800 dark:bg-slate-900/70">
          <ShoppingBag className="size-3.5" /> MIS PEDIDOS
        </span>
        <h1
          aria-label="Mis pedidos"
          className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-100"
        >
          Tus pedidos,
          <span className="block text-brand-text">siempre a mano.</span>
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          Consultá el historial de tus compras, seguí su estado y revisá los
          productos que reservaste en cada farmacia.
        </p>
      </div>
      <svg
        aria-hidden="true"
        viewBox="0 0 180 180"
        className="relative hidden size-40 shrink-0 sm:block"
      >
        <circle cx="90" cy="90" r="78" fill="#7dd3fc" opacity=".2" />
        <circle cx="90" cy="90" r="62" fill="#bae6fd" opacity=".5" />
        <rect
          x="48"
          y="53"
          width="86"
          height="95"
          rx="16"
          fill="#1679ae"
          opacity=".15"
        />
        <rect
          x="40"
          y="44"
          width="88"
          height="98"
          rx="16"
          fill="white"
          stroke="#bae6fd"
          strokeWidth="2"
        />
        <path
          d="M64 48v-9a20 20 0 0 1 40 0v9"
          fill="none"
          stroke="#1679ae"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M68 85h32m-16-16v32"
          stroke="#1679ae"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d="M62 119h43"
          stroke="#bae6fd"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <circle
          cx="131"
          cy="131"
          r="23"
          fill="#1679ae"
          stroke="white"
          strokeWidth="3"
        />
        <path
          d="m120 131 8 8 15-16"
          stroke="white"
          fill="none"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M22 48h12m-6-6v12m119 2h12m-6-6v12"
          stroke="#1679ae"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    </section>
  );
}
