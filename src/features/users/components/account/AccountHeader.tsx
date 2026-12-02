import { UserRound } from "lucide-react";
import { AccountIllustration } from "./AccountIllustration";
export function AccountHeader() {
  return (
    <section className="relative isolate overflow-hidden rounded-3xl border border-sky-200/70 bg-linear-to-br from-sky-50 via-sky-100 to-cyan-100 p-5 sm:p-8 lg:px-10 dark:border-sky-900/50 dark:from-slate-900 dark:via-sky-950/70 dark:to-cyan-950/60">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-32 size-80 rounded-full bg-sky-300/30 blur-3xl dark:bg-sky-700/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-32 left-1/3 size-72 rounded-full bg-cyan-300/20 blur-3xl dark:bg-cyan-700/10"
      />
      <div className="relative grid items-center gap-6 sm:grid-cols-[minmax(0,1fr)_180px]">
        <div className="space-y-3 min-w-0">
          <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white/60 px-3 py-1.5 text-xs font-semibold tracking-wide text-brand-text dark:border-sky-800/50 dark:bg-sky-950/40">
            <UserRound className="size-3.5" /> MI PERFIL
          </span>
          <h1
            aria-label="Mi cuenta"
            className="text-3xl font-bold leading-tight tracking-tight text-slate-900 sm:text-4xl dark:text-slate-100"
          >
            Tu cuenta,{" "}
            <span className="block text-brand-text">todo en un lugar.</span>
          </h1>
          <p className="max-w-xl text-sm leading-relaxed text-slate-600 sm:text-base dark:text-slate-400">
            Administrá tu información personal y personalizá tu experiencia en
            MediFind.
          </p>
        </div>
        <div className="hidden justify-center sm:flex">
          <AccountIllustration className="w-full max-w-44" />
        </div>
      </div>
    </section>
  );
}
