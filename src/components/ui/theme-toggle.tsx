import { Moon, Sun, Monitor } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/ui/theme-context";
import { cn } from "@/lib/utils";

interface ThemeToggleProps {
  className?: string;
}

const themeConfig = {
  light: {
    icon: Sun,
    label: "Claro",
    next: "dark",
  },
  dark: {
    icon: Moon,
    label: "Oscuro",
    next: "system",
  },
  system: {
    icon: Monitor,
    label: "Sistema",
    next: "light",
  },
} as const;

export default function ModeToggle({ className }: ThemeToggleProps) {
  const { theme, setTheme } = useTheme();

  const currentTheme = themeConfig[theme];
  const Icon = currentTheme.icon;
  const nextTheme = themeConfig[currentTheme.next];

  const handleToggle = () => {
    setTheme(currentTheme.next);
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      onClick={handleToggle}
      title={`Tema: ${currentTheme.label}. Cambiar a ${nextTheme.label.toLowerCase()}`}
      aria-label={`Tema actual: ${currentTheme.label}. Cambiar a ${nextTheme.label.toLowerCase()}`}
      className={cn(
        "relative size-11 rounded-xl cursor-pointer",

        // Light mode
        "border-slate-200/80 bg-white/70",
        "text-slate-700 backdrop-blur-md shadow-sm",
        "hover:bg-white hover:text-[#1679ae]",

        // Dark mode
        "dark:border-white/10 dark:bg-white/10",
        "dark:text-slate-200",
        "dark:hover:bg-white/20",
        "dark:hover:text-[#65c5f5]",

        // Animation
        "transition-all duration-200",
        "active:scale-90",

        className,
      )}
    >
      <Icon
        key={theme}
        className="
          size-5!
          animate-in fade-in zoom-in-75
          duration-200
        "
      />
    </Button>
  );
}
