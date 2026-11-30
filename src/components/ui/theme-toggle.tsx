import { Moon, Sun, Monitor } from "lucide-react";
import { IconButton } from "@/components/ui/icon-button";
import { useTheme } from "@/components/ui/theme-context";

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
    <IconButton
      onClick={handleToggle}
      title={`Tema: ${currentTheme.label}. Cambiar a ${nextTheme.label.toLowerCase()}`}
      aria-label={`Tema actual: ${currentTheme.label}. Cambiar a ${nextTheme.label.toLowerCase()}`}
      className={className}
    >
      <Icon
        key={theme}
        className="
          animate-in fade-in zoom-in-75
          duration-200
        "
      />
    </IconButton>
  );
}
