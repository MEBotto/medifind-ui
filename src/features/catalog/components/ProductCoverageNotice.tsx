import { ShieldCheck } from "lucide-react";

import { cn } from "@/lib/utils";

interface ProductCoverageNoticeProps {
  className?: string;
}

export function ProductCoverageNotice({
  className,
}: ProductCoverageNoticeProps) {
  return (
    <div
      className={cn(
        `
          flex items-start gap-3
          rounded-2xl border border-sky-200/70
          bg-sky-50 p-4

          dark:border-sky-900/60
          dark:bg-sky-950/30
        `,
        className,
      )}
    >
      <div
        className="
          flex size-10 shrink-0 items-center
          justify-center rounded-xl
          bg-white text-brand-text
          shadow-sm dark:bg-sky-900/50
        "
      >
        <ShieldCheck className="size-5" />
      </div>

      <div className="space-y-1">
        <h3 className="text-sm font-semibold text-brand-text">
          Cobertura médica
        </h3>

        <p
          className="
            text-xs leading-relaxed
            text-slate-600 dark:text-slate-400
          "
        >
          Los precios publicados corresponden al precio de venta al público sin
          cobertura médica. El importe final puede variar según los descuentos y
          beneficios de tu obra social o prepaga.
        </p>
      </div>
    </div>
  );
}
