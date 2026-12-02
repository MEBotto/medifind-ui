import type { LucideIcon } from "lucide-react";

interface AccountInformationItemProps {
  icon: LucideIcon;
  label: string;
  value?: string | number | null;
}

export function AccountInformationItem({
  icon: Icon,
  label,
  value,
}: AccountInformationItemProps) {
  const hasValue = value !== null && value !== undefined && value !== "";

  return (
    <div
      className="
        min-w-0 space-y-3

        rounded-xl border border-slate-200/60
        bg-slate-50/70 p-4

        transition-colors duration-200
        hover:border-sky-200

        dark:border-slate-800
        dark:bg-slate-800/40
        dark:hover:border-sky-900
      "
    >
      {/* Label */}

      <dt
        className="
          flex min-w-0 items-center gap-2.5

          text-sm font-medium text-slate-500

          dark:text-slate-400
        "
      >
        <div
          className="
            flex size-9 shrink-0
            items-center justify-center

            rounded-xl bg-brand-soft
            text-brand-text
          "
        >
          <Icon className="size-4.5" strokeWidth={1.8} />
        </div>

        <span>{label}</span>
      </dt>

      {/* Value */}

      <dd
        className="
          min-w-0 wrap-anywhere

          text-sm font-semibold
          text-slate-900

          sm:text-base

          dark:text-slate-100
        "
      >
        {hasValue ? (
          value
        ) : (
          <span className="font-normal text-muted-foreground">
            No informado
          </span>
        )}
      </dd>
    </div>
  );
}
