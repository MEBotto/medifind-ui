import type { ComponentProps } from "react";
import { RotateCcw } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import "./filter-controls.css";

export function FilterBar({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      {...props}
      className={cn(
        "mf-filter-bar mf-filter-row flex min-w-0 flex-wrap gap-3",
        className,
      )}
    />
  );
}

export function FilterField({ className, ...props }: ComponentProps<"label">) {
  return <label {...props} className={cn("mf-filter-field", className)} />;
}

export function ResetFiltersButton({
  className,
  children,
  ...props
}: ComponentProps<typeof Button>) {
  return (
    <Button
      type="button"
      variant="outline"
      {...props}
      className={cn("mf-filter-reset", className)}
    >
      {children ?? (
        <>
          <RotateCcw className="size-4" /> Restablecer filtros
        </>
      )}
    </Button>
  );
}
