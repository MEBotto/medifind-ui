import "@/components/common/filters/filter-controls.css";
import { useId } from "react";
import { ChevronDown } from "lucide-react";

interface Props<T extends string | number> {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  disabled?: boolean;
}

/** Same native select treatment as CatalogResultsToolbar / CatalogPageSizeSelector. */
export function OrdersSelect<T extends string | number>({
  label,
  value,
  options,
  onChange,
  disabled,
}: Props<T>) {
  const id = useId();
  return (
    <div className="mf-filter-bar flex min-w-0 items-center gap-2 text-sm">
      <label
        htmlFor={id}
        className="hidden whitespace-nowrap text-muted-foreground sm:inline"
      >
        {label}:
      </label>
      <div className="relative min-w-0">
        <select
          id={id}
          aria-label={label}
          value={String(value)}
          disabled={disabled}
          onChange={(event) => {
            const option = options.find(
              (item) => String(item.value) === event.target.value,
            );
            if (option) onChange(option.value);
          }}
          className="h-10 max-w-full min-w-20 cursor-pointer appearance-none rounded-xl border border-slate-200 bg-white pr-9 pl-3 text-sm font-medium transition-colors hover:border-brand/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900"
        >
          {options.map((option) => (
            <option key={option.value} value={String(option.value)}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted-foreground" />
      </div>
    </div>
  );
}
