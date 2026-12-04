import { Package } from "lucide-react";

function InventoryIllustration() {
  return (
    <svg
      viewBox="0 0 200 180"
      fill="none"
      aria-hidden="true"
      className="relative hidden h-40 w-48 shrink-0 sm:block"
    >
      <circle cx="100" cy="90" r="78" fill="#7dd3fc" opacity=".22" />
      <circle
        cx="100"
        cy="90"
        r="60"
        stroke="#38bdf8"
        strokeDasharray="5 7"
        opacity=".5"
      />
      <rect
        x="37"
        y="55"
        width="123"
        height="105"
        rx="12"
        fill="currentColor"
        className="text-white dark:text-slate-800"
        stroke="#1679ae"
        strokeWidth="2"
      />
      <path d="M38 103h121" stroke="#1679ae" strokeWidth="3" />
      <path
        d="M28 55l23-23h95l23 23z"
        fill="#38bdf8"
        stroke="#1679ae"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <rect
        x="79"
        y="11"
        width="40"
        height="40"
        rx="11"
        fill="currentColor"
        className="text-white dark:text-slate-800"
        stroke="#1679ae"
        strokeWidth="2"
      />
      <path
        d="M99 21v20M89 31h20"
        stroke="#1679ae"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <rect
        x="50"
        y="72"
        width="27"
        height="25"
        rx="4"
        fill="#bae6fd"
        stroke="#1679ae"
        strokeWidth="1.5"
      />
      <path
        d="M55 81h17M55 87h12"
        stroke="#1679ae"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <rect
        x="86"
        y="76"
        width="19"
        height="21"
        rx="4"
        fill="#99f6e4"
        stroke="#0d9488"
        strokeWidth="1.5"
      />
      <rect x="88" y="69" width="15" height="8" rx="2" fill="#0d9488" />
      <rect
        x="115"
        y="70"
        width="30"
        height="27"
        rx="4"
        fill="#e0f2fe"
        stroke="#1679ae"
        strokeWidth="1.5"
      />
      <path
        d="M130 76v15M123 83.5h14"
        stroke="#1679ae"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <rect
        x="49"
        y="119"
        width="35"
        height="28"
        rx="5"
        fill="#fef3c7"
        stroke="#d97706"
        strokeWidth="1.5"
      />
      <path d="M66.5 119v28" stroke="#d97706" strokeWidth="1.5" />
      <rect
        x="93"
        y="114"
        width="42"
        height="33"
        rx="5"
        fill="#bae6fd"
        stroke="#1679ae"
        strokeWidth="1.5"
      />
      <path
        d="M105 123h18M105 129h18M105 135h12"
        stroke="#1679ae"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <circle cx="158" cy="144" r="25" fill="#0d9488" />
      <circle cx="158" cy="144" r="20" stroke="white" opacity=".35" />
      <path
        d="M148 144l7 7 13-15"
        stroke="white"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M21 95v12M15 101h12M177 39v12M171 45h12"
        stroke="#38bdf8"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function InventoryHeader() {
  return (
    <section className="relative isolate flex min-w-0 items-center justify-between gap-4 overflow-hidden rounded-3xl border border-sky-200 bg-linear-to-br from-sky-50 via-sky-100 to-cyan-100 px-5 py-7 sm:px-9 sm:py-9 dark:border-sky-900 dark:from-slate-900 dark:via-sky-950 dark:to-cyan-950/60">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-12 -top-24 size-72 rounded-full bg-sky-300/40 blur-3xl dark:bg-sky-700/20"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-1/3 size-64 rounded-full bg-cyan-300/30 blur-3xl dark:bg-cyan-700/10"
      />
      <div className="relative min-w-0 space-y-3">
        <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/70 px-3 py-1 text-xs font-semibold tracking-wide text-brand-text dark:border-sky-800 dark:bg-slate-900/70">
          <Package className="size-3.5" /> MIS PRODUCTOS
        </span>
        <h1
          aria-label="Mis productos"
          className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-100"
        >
          Tu inventario,
          <span className="block text-brand-text">bajo control.</span>
        </h1>
        <p className="max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-300">
          Administrá las publicaciones, el stock disponible y los precios
          estimados de tu farmacia desde un único lugar.
        </p>
      </div>
      <InventoryIllustration />
    </section>
  );
}
