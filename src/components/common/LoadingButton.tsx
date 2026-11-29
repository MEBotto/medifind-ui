import type { ComponentProps } from "react";
import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

type LoadingButtonProps = Omit<ComponentProps<typeof Button>, "asChild"> & {
  isLoading?: boolean;
  loadingLabel?: string;
};

export function LoadingButton({ isLoading = false, loadingLabel = "Procesando...", disabled, children, ...props }: LoadingButtonProps) {
  return (
    <Button {...props} disabled={disabled || isLoading} aria-busy={isLoading}>
      {isLoading ? <><LoaderCircle aria-hidden="true" className="size-4 motion-safe:animate-spin" />{loadingLabel}</> : children}
    </Button>
  );
}
