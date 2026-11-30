import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

interface HomeSectionHeaderProps {
  title: string;
  description?: string;
  actionLabel?: string;
  actionHref?: string;
}

export function HomeSectionHeader({
  title,
  description,
  actionLabel = "Ver todos",
  actionHref,
}: HomeSectionHeaderProps) {
  return (
    <div
      className="
        flex flex-wrap items-center
        justify-between gap-3
      "
    >
      <div className="min-w-0 space-y-1">
        <h2
          className="
            text-xl font-semibold tracking-tight
            text-slate-900 sm:text-2xl
            dark:text-slate-100
          "
        >
          {title}
        </h2>

        {description && (
          <p
            className="
              text-sm text-slate-500
              dark:text-slate-400
            "
          >
            {description}
          </p>
        )}
      </div>

      {actionHref && (
        <Link
          to={actionHref}
          className="
            group inline-flex shrink-0 items-center
            gap-2 rounded-lg px-3 py-2
            text-sm font-medium text-brand-text

            transition-colors hover:bg-brand-soft
          "
        >
          {actionLabel}

          <ArrowRight
            className="
              size-4 transition-transform
              group-hover:translate-x-1
            "
          />
        </Link>
      )}
    </div>
  );
}
