import {
  Heart,
  ShoppingCart,
  Package,
  UserRound,
  LogIn,
  type LucideIcon,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import LoginForm from "./LoginForm";

import type { Session } from "../authSlice";

import type {
  AuthDialogOptions,
  AuthDialogReason,
} from "../types/authDialog.types";

interface DialogConfiguration {
  icon: LucideIcon;

  title: string;

  description: string;
}

const DIALOG_CONFIG: Record<AuthDialogReason, DialogConfiguration> = {
  login: {
    icon: LogIn,

    title: "¡Bienvenido a MediFind!",

    description: "Iniciá sesión para acceder a tu cuenta.",
  },

  favorites: {
    icon: Heart,

    title: "Iniciá sesión para agregar a favoritos",

    description:
      "Guardá tus farmacias habituales y accedé a ellas desde tu cuenta.",
  },

  checkout: {
    icon: ShoppingCart,

    title: "Iniciá sesión para continuar con tu compra",

    description: "Accedé a tu cuenta para finalizar tu pedido.",
  },

  orders: {
    icon: Package,

    title: "Iniciá sesión para consultar tus pedidos",

    description: "Consultá el estado y el historial de tus compras.",
  },

  account: {
    icon: UserRound,

    title: "Iniciá sesión para acceder a tu cuenta",

    description: "Administrá tus datos personales y preferencias.",
  },
};

interface AuthRequiredDialogProps {
  open: boolean;

  options: AuthDialogOptions;

  isLoading: boolean;

  onOpenChange: (open: boolean) => void;

  onSuccess: (session: Session) => void;

  onLoadingChange: (loading: boolean) => void;
}

export function AuthRequiredDialog({
  open,
  options,
  isLoading,
  onOpenChange,
  onSuccess,
  onLoadingChange,
}: AuthRequiredDialogProps) {
  const configuration = DIALOG_CONFIG[options.reason ?? "login"];

  const Icon = configuration.icon;

  const title = options.title ?? configuration.title;

  const description = options.description ?? configuration.description;

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen && isLoading) {
      return;
    }

    onOpenChange(nextOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={!isLoading}
        onEscapeKeyDown={(event) => {
          if (isLoading) {
            event.preventDefault();
          }
        }}
        onInteractOutside={(event) => {
          if (isLoading) {
            event.preventDefault();
          }
        }}
        className="
          max-h-[calc(100dvh-2rem)]
          overflow-y-auto
          rounded-3xl border-slate-200
          bg-white p-6 shadow-2xl

          sm:max-w-110 sm:p-8

          dark:border-slate-700
          dark:bg-slate-900
        "
      >
        {/* Header */}
        <DialogHeader className="items-center gap-3 pb-2 text-center sm:text-center">
          <div
            className="
              flex size-16 items-center
              justify-center rounded-2xl
              bg-brand-soft text-brand-text
            "
          >
            <Icon className="size-8" strokeWidth={1.7} aria-hidden="true" />
          </div>

          <DialogTitle
            className="
              max-w-xs text-xl font-bold
              leading-tight tracking-tight

              text-slate-900 sm:text-2xl
              dark:text-slate-100
            "
          >
            {title}
          </DialogTitle>

          <DialogDescription
            className="
              max-w-xs text-sm
              leading-relaxed
              text-slate-500
              dark:text-slate-400
            "
          >
            {description}
          </DialogDescription>
        </DialogHeader>

        {/* Authentication form */}
        {open && (
          <LoginForm
            variant="dialog"
            onSuccess={onSuccess}
            onCancel={() => handleOpenChange(false)}
            onLoadingChange={onLoadingChange}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
