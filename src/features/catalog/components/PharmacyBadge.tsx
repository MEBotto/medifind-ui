import { Store } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface PharmacyBadgeProps {
  name: string;
  className?: string;
}

export function PharmacyBadge({ name, className }: PharmacyBadgeProps) {
  return (
    <Badge
      variant="outline"
      title={name}
      className={cn(
        "max-w-full gap-1.5 rounded-full px-2.5 py-1",
        "border-transparent bg-brand-soft text-brand-text",
        className,
      )}
    >
      <Store className="size-3.5! shrink-0" aria-hidden="true" />

      <span className="truncate">{name}</span>
    </Badge>
  );
}
