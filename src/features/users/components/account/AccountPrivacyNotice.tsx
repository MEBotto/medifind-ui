import { LockKeyhole } from "lucide-react";
export function AccountPrivacyNotice() {
  return (
    <section className="flex items-start gap-4 rounded-2xl border border-sky-200/70 bg-sky-50/60 p-5 dark:border-sky-900/50 dark:bg-sky-950/20">
      <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand-text">
        <LockKeyhole className="size-5" strokeWidth={1.8} />
      </div>
      <div className="min-w-0 space-y-1">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          Tu privacidad es importante
        </h3>
        <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          El acceso a tu foto de perfil requiere una sesión autenticada. Podés
          cambiarla o eliminarla cuando quieras.
        </p>
      </div>
    </section>
  );
}
