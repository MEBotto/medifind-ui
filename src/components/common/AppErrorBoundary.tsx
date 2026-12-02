import { Component, type ErrorInfo, type ReactNode } from "react";

import { AlertTriangle, RefreshCw, WifiOff, House } from "lucide-react";

import { Button } from "@/components/ui/button";

// Types

interface AppErrorBoundaryProps {
  children: ReactNode;
}

interface AppErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  isOnline: boolean;
}

// Helpers

function isDynamicImportError(error: Error | null): boolean {
  if (!error) {
    return false;
  }

  const message = error.message.toLowerCase();

  return (
    message.includes("failed to fetch dynamically imported module") ||
    message.includes("error loading dynamically imported module") ||
    message.includes("importing a module script failed") ||
    message.includes("loading chunk") ||
    error.name === "ChunkLoadError"
  );
}

// Error boundary

export class AppErrorBoundary extends Component<
  AppErrorBoundaryProps,
  AppErrorBoundaryState
> {
  public state: AppErrorBoundaryState = {
    hasError: false,

    error: null,

    isOnline: typeof navigator === "undefined" ? true : navigator.onLine,
  };

  public static getDerivedStateFromError(
    error: Error,
  ): Partial<AppErrorBoundaryState> {
    return {
      hasError: true,

      error,
    };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error("Application error:", error, errorInfo.componentStack);
  }

  public componentDidMount(): void {
    window.addEventListener("online", this.handleConnectionChange);

    window.addEventListener("offline", this.handleConnectionChange);

    this.handleConnectionChange();
  }

  public componentWillUnmount(): void {
    window.removeEventListener("online", this.handleConnectionChange);

    window.removeEventListener("offline", this.handleConnectionChange);
  }

  private handleConnectionChange = (): void => {
    this.setState({
      isOnline: navigator.onLine,
    });
  };

  private handleRetry = (): void => {
    if (!navigator.onLine) {
      return;
    }

    window.location.reload();
  };

  private handleGoHome = (): void => {
    if (!navigator.onLine) {
      return;
    }

    window.location.assign("/dashboard");
  };

  public render(): ReactNode {
    const { hasError, error, isOnline } = this.state;

    if (!hasError) {
      return this.props.children;
    }

    const dynamicImportError = isDynamicImportError(error);

    const Icon = !isOnline ? WifiOff : AlertTriangle;

    const title = !isOnline
      ? "No tenés conexión a Internet"
      : dynamicImportError
        ? "No pudimos cargar esta página"
        : "Ocurrió un error inesperado";

    const description = !isOnline
      ? "Verificá tu conexión. Cuando vuelvas a estar conectado, podrás reintentar."
      : dynamicImportError
        ? "No pudimos descargar los recursos necesarios para mostrar esta página. Intentá cargarla nuevamente."
        : "Encontramos un problema al mostrar esta página. Podés reintentar o volver al inicio.";

    return (
      <main
        role="alert"
        className="
          flex min-h-dvh w-full
          items-center justify-center
          bg-background px-4 py-12
        "
      >
        <div
          className="
            w-full max-w-md space-y-6
            rounded-2xl border bg-card
            p-6 text-center shadow-sm
            sm:p-8
          "
        >
          {/* Icon */}

          <div
            className="
              mx-auto flex size-16
              items-center justify-center
              rounded-full
              bg-amber-100 text-amber-600
              dark:bg-amber-950/40
              dark:text-amber-400
            "
          >
            <Icon className="size-8" />
          </div>

          {/* Message */}

          <div className="space-y-2">
            <h1
              className="
                text-xl font-semibold
                tracking-tight sm:text-2xl
              "
            >
              {title}
            </h1>

            <p
              className="
                text-sm leading-relaxed
                text-muted-foreground
              "
            >
              {description}
            </p>
          </div>

          {/* Connection status */}

          <div
            role="status"
            className="
              flex items-center justify-center
              gap-2 text-sm
              text-muted-foreground
            "
          >
            <span
              aria-hidden="true"
              className={`
                size-2 rounded-full
                ${isOnline ? "bg-emerald-500" : "bg-red-500"}
              `}
            />

            {isOnline ? "Conexión disponible" : "Sin conexión"}
          </div>

          {/* Actions */}

          <div className="flex flex-col gap-3">
            <Button
              onClick={this.handleRetry}
              disabled={!isOnline}
              className="w-full gap-2"
            >
              <RefreshCw className="size-4" />
              Reintentar
            </Button>

            <Button
              variant="outline"
              onClick={this.handleGoHome}
              disabled={!isOnline}
              className="w-full gap-2"
            >
              <House className="size-4" />
              Volver al inicio
            </Button>
          </div>

          {/* Development information */}

          {import.meta.env.DEV && error && (
            <details
              className="
                rounded-lg border
                bg-muted/40 p-3
                text-left text-xs
              "
            >
              <summary
                className="
                  cursor-pointer font-medium
                  text-muted-foreground
                "
              >
                Información técnica
              </summary>

              <pre
                className="
                  mt-3 whitespace-pre-wrap
                  break-all
                  text-muted-foreground
                "
              >
                {error.name}: {error.message}
              </pre>
            </details>
          )}
        </div>
      </main>
    );
  }
}
