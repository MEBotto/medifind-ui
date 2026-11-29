import type { ReactNode } from "react";
import Logo from "@/components/branding/MediFindLogo";
import ModeToggle from "@/components/ui/theme-toggle";
import { Search, MapPin, ShieldCheck } from "lucide-react";
import { cn } from "@/lib/utils";

interface AuthLayoutProps {
  children: ReactNode;
  title: string;
  highlightedTitle: string;
  description: string;
  variant?: "login" | "register";
}

const features = [
  {
    icon: Search,
    label: "Encontrá tus medicamentos fácilmente",
  },
  {
    icon: MapPin,
    label: "Descubrí farmacias cercanas",
  },
  {
    icon: ShieldCheck,
    label: "Gestioná tus pedidos en un solo lugar",
  },
];

export default function AuthLayout({
  children,
  title,
  highlightedTitle,
  description,
  variant = "login",
}: AuthLayoutProps) {
  const isRegister = variant === "register";

  return (
    <main
      className="
        relative min-h-dvh overflow-hidden
        bg-linear-to-br
        from-emerald-100 via-indigo-200 to-sky-100
        text-slate-900
        dark:from-slate-950
        dark:via-slate-900
        dark:to-cyan-950
        dark:text-slate-100
      "
    >
      {/* Theme toggle */}
      <div className="absolute top-4 right-4 z-30 sm:top-6 sm:right-6">
        <ModeToggle />
      </div>

      {/* Decorative background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="
            absolute -top-32 -left-32 size-96
            rounded-full bg-sky-300/30 blur-3xl
            dark:bg-sky-500/10
          "
        />

        <div
          className="
            absolute -right-32 -bottom-32 size-96
            rounded-full bg-emerald-300/40 blur-3xl
            dark:bg-emerald-500/10
          "
        />

        <div
          className="
            absolute top-1/3 left-1/3 size-72
            rounded-full bg-indigo-300/20 blur-3xl
            dark:bg-indigo-500/10
          "
        />
      </div>

      <div className="relative z-10 mx-auto flex min-h-dvh max-w-7xl flex-col px-5 sm:px-8">
        <div
          className={cn(
            "flex flex-1 items-center justify-center pt-20 pb-8",
            isRegister ? "lg:py-6" : "lg:py-12",
          )}
        >
          <div
            className={cn(
              "grid w-full items-center gap-10 lg:gap-20",
              isRegister
                ? "max-w-6xl lg:grid-cols-[0.85fr_1.15fr]"
                : "max-w-5xl lg:grid-cols-2",
            )}
          >
            {/* Brand presentation */}
            <section className="flex flex-col items-center lg:items-start">
              <Logo className="h-14 w-auto max-w-full sm:h-16" />

              {/* Desktop presentation */}
              <div className="hidden lg:block">
                <h1
                  className="
                    mt-12 text-5xl font-bold
                    leading-tight tracking-tight
                    text-slate-900 dark:text-white
                  "
                >
                  {title}

                  <span className="block text-[#1679ae] dark:text-[#65c5f5]">
                    {highlightedTitle}
                  </span>
                </h1>

                <p
                  className="
                    mt-6 max-w-md text-lg leading-relaxed
                    text-slate-600 dark:text-slate-300
                  "
                >
                  {description}
                </p>

                <div className="mt-10 space-y-5">
                  {features.map(({ icon: Icon, label }) => (
                    <div key={label} className="flex items-center gap-4">
                      <div
                        className="
                          flex size-12 shrink-0
                          items-center justify-center
                          rounded-xl border border-white/50
                          bg-white/60 shadow-sm
                          dark:border-white/10
                          dark:bg-white/10
                        "
                      >
                        <Icon className="size-6 text-[#1679ae] dark:text-[#65c5f5]" />
                      </div>

                      <span className="font-medium text-slate-700 dark:text-slate-200">
                        {label}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Mobile presentation */}
              <p
                className="
                  mt-3 text-center text-sm
                  text-slate-600 lg:hidden
                  dark:text-slate-300
                "
              >
                Tu plataforma médica de confianza
              </p>
            </section>

            {/* Authentication form */}
            <section
              className={cn(
                "mx-auto w-full",
                isRegister ? "max-w-xl" : "max-w-md",
              )}
            >
              {children}
            </section>
          </div>
        </div>

        {/* Footer */}
        <footer
          className="
            py-4 text-center text-xs
            text-slate-600 dark:text-slate-400
          "
        >
          © {new Date().getFullYear()} MediFind. Todos los derechos reservados.
        </footer>
      </div>
    </main>
  );
}
