import { useState } from "react";

import { useForm, useWatch } from "react-hook-form";

import {
  LockKeyhole,
  ShieldCheck,
  Check,
  LoaderCircle,
  AlertCircle,
  Circle,
} from "lucide-react";

import { Button } from "@/components/ui/button";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import { AccountPasswordInput } from "./AccountPasswordInput";

import { useChangePassword } from "@/features/users/hooks/useChangePassword";

import {
  validateNewPassword,
  validateDifferentPassword,
  validatePasswordConfirmation,
  getPasswordErrorMessage,
} from "@/features/users/utils/password.validation";

import type { ProfileOwner } from "@/features/users/types/profile.types";

import type { ChangePasswordFormValues } from "@/features/users/types/security.types";

interface AccountChangePasswordDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;

  owner: ProfileOwner;
}

const initialValues: ChangePasswordFormValues = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};

export function AccountChangePasswordDialog({
  open,
  onOpenChange,
  owner,
}: AccountChangePasswordDialogProps) {
  const [error, setError] = useState("");

  const password = useChangePassword(owner);

  const {
    control,
    register,
    handleSubmit,
    getValues,
    reset,

    formState: { errors, isSubmitting, isValid },
  } = useForm<ChangePasswordFormValues>({
    defaultValues: initialValues,
    mode: "onChange",
  });

  const currentPassword = useWatch({
    control,
    name: "currentPassword",
  });

  const newPassword = useWatch({
    control,
    name: "newPassword",
  });

  const confirmation = useWatch({
    control,
    name: "confirmPassword",
  });

  const requirements = [
    {
      label: "Mínimo 12 caracteres",
      valid: newPassword.length >= 12,
    },
    {
      label: "No superar los 72 bytes",
      valid:
        newPassword.length > 0 &&
        new TextEncoder().encode(newPassword).length <= 72,
    },
    {
      label: "Diferente de la contraseña actual",
      valid: newPassword.length > 0 && newPassword !== currentPassword,
    },
  ];

  const blocked = isSubmitting || password.isLoading;

  function close() {
    if (blocked) return;

    reset(initialValues);
    setError("");
    onOpenChange(false);
  }

  const submit = handleSubmit(async (values) => {
    setError("");

    try {
      await password.changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });

      reset(initialValues);
    } catch (error) {
      setError(getPasswordErrorMessage(error));
    }
  });

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        if (!value) close();
      }}
    >
      <DialogContent
        showCloseButton={!blocked}
        className="
          flex max-h-[90dvh] min-h-0
          flex-col gap-0 overflow-hidden

          rounded-3xl border-slate-200
          bg-white p-0 shadow-2xl

          sm:max-w-lg

          dark:border-slate-800
          dark:bg-slate-900
        "
        onEscapeKeyDown={(event) => {
          if (blocked) event.preventDefault();
        }}
        onPointerDownOutside={(event) => {
          if (blocked) event.preventDefault();
        }}
      >
        {/* Header */}

        <DialogHeader
          className="
            shrink-0 border-b
            border-slate-100

            p-5 pr-12 text-left

            dark:border-slate-800
          "
        >
          <div className="flex items-center gap-3">
            <div
              className="
                flex size-12 shrink-0
                items-center justify-center

                rounded-2xl bg-brand-soft
                text-brand-text
              "
            >
              <LockKeyhole className="size-6" />
            </div>

            <div className="min-w-0 space-y-1.5">
              <DialogTitle className="text-lg font-semibold">
                Cambiar contraseña
              </DialogTitle>

              <DialogDescription>
                Actualizá las credenciales de acceso a tu cuenta.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={submit} noValidate className="flex min-h-0 flex-col">
          {/* Scrollable form */}

          <div
            className="
              catalog-scrollbar

              min-h-0 space-y-5
              overflow-y-auto
              overscroll-contain

              p-5 sm:p-6
            "
          >
            <AccountPasswordInput
              label="Contraseña actual"
              placeholder="Ingresá tu contraseña actual"
              autoComplete="current-password"
              maxLength={1024}
              disabled={blocked}
              error={errors.currentPassword?.message}
              {...register("currentPassword", {
                required: "Ingresá tu contraseña actual.",
                deps: ["newPassword"],
              })}
            />

            <AccountPasswordInput
              label="Nueva contraseña"
              placeholder="Ingresá tu nueva contraseña"
              autoComplete="new-password"
              disabled={blocked}
              error={errors.newPassword?.message}
              {...register("newPassword", {
                required: "Ingresá una nueva contraseña.",

                deps: ["confirmPassword"],

                validate: {
                  policy: validateNewPassword,

                  different: (value) =>
                    validateDifferentPassword(
                      getValues("currentPassword"),
                      value,
                    ),
                },
              })}
            />

            {/* Password requirements */}

            <div
              className="
                space-y-2 rounded-xl

                border border-slate-200
                bg-slate-50/70 p-3

                dark:border-slate-800
                dark:bg-slate-800/40
              "
            >
              {requirements.map(({ label, valid }) => {
                const Icon = valid ? Check : Circle;

                return (
                  <div
                    key={label}
                    className={`
                      flex items-center gap-2
                      text-xs

                      ${
                        valid
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-muted-foreground"
                      }
                    `}
                  >
                    <Icon className="size-3.5 shrink-0" />

                    {label}
                  </div>
                );
              })}
            </div>

            <AccountPasswordInput
              label="Confirmar nueva contraseña"
              placeholder="Repetí la nueva contraseña"
              autoComplete="new-password"
              disabled={blocked}
              error={errors.confirmPassword?.message}
              {...register("confirmPassword", {
                required: "Confirmá tu nueva contraseña.",

                validate: (value) =>
                  validatePasswordConfirmation(getValues("newPassword"), value),
              })}
            />

            {/* Security notice */}

            <div
              className="
                flex items-start gap-3

                rounded-xl border border-sky-200
                bg-sky-50/70 p-4

                dark:border-sky-900
                dark:bg-sky-950/20
              "
            >
              <ShieldCheck
                className="
                  mt-0.5 size-5 shrink-0
                  text-brand-text
                "
              />

              <div className="min-w-0 space-y-1">
                <p className="text-sm font-semibold text-brand-text">
                  Protección de tu cuenta
                </p>

                <p className="text-xs leading-relaxed text-muted-foreground">
                  Al actualizar tu contraseña deberás volver a iniciar sesión en
                  todos tus dispositivos.
                </p>
              </div>
            </div>

            {/* Error */}

            {error && (
              <div
                role="alert"
                className="
                  flex items-start gap-2

                  rounded-xl border border-red-200
                  bg-red-50 p-3 text-sm text-red-700

                  dark:border-red-900
                  dark:bg-red-950/30
                  dark:text-red-400
                "
              >
                <AlertCircle className="mt-0.5 size-4 shrink-0" />

                {error}
              </div>
            )}
          </div>

          {/* Fixed footer */}

          <footer
            className="
              flex shrink-0 flex-wrap
              justify-end gap-2

              border-t border-slate-100
              p-5

              dark:border-slate-800
            "
          >
            <Button
              type="button"
              variant="outline"
              disabled={blocked}
              onClick={close}
              className="
                h-10 cursor-pointer
                rounded-xl px-4
              "
            >
              Cancelar
            </Button>

            <Button
              type="submit"
              disabled={
                blocked ||
                !isValid ||
                !requirements.every((item) => item.valid) ||
                !confirmation ||
                confirmation !== newPassword
              }
              className="
                h-10 cursor-pointer gap-2

                rounded-xl bg-brand px-4
                text-brand-foreground

                hover:bg-brand-hover
              "
            >
              {blocked ? (
                <LoaderCircle className="size-4 animate-spin" />
              ) : (
                <Check className="size-4" />
              )}

              {blocked ? "Actualizando..." : "Actualizar contraseña"}
            </Button>
          </footer>
        </form>
      </DialogContent>
    </Dialog>
  );
}
