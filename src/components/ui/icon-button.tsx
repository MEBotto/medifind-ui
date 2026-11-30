import type { ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type IconButtonProps = ComponentProps<typeof Button>;

export function IconButton({ className, children, ...props }: IconButtonProps) {
  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      {...props}
      className={cn(
        "relative size-11 shrink-0 rounded-xl cursor-pointer",

        // Light mode
        "border-slate-200/80 bg-white/70",
        "text-slate-700 backdrop-blur-md shadow-sm",
        "hover:bg-white hover:text-[#1679ae]",
        "hover:border-sky-200",

        // Dark mode
        "dark:border-white/10 dark:bg-white/10",
        "dark:text-slate-200",
        "dark:hover:bg-white/20",
        "dark:hover:text-[#65c5f5]",
        "dark:hover:border-sky-500/30",

        // Focus
        "focus-visible:ring-2",
        "focus-visible:ring-sky-500/30",

        // Animation
        "transition-all duration-200",
        "active:scale-90",

        // Icon size
        "[&_svg]:size-5!",

        className,
      )}
    >
      {children}
    </Button>
  );
}
