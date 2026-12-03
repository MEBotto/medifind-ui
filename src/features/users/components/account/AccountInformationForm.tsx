import { useId, useState } from "react";

import { useForm } from "react-hook-form";

import {
  UserRound,
  AtSign,
  IdCard,
  Phone,
  Check,
  X,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
  getProfileChanges,
  getProfileErrorMessage,
} from "@/features/users/utils/profile.utils";

import {
  validateUsername,
  validateName,
  validateDni,
  validatePhone,
} from "@/features/users/utils/profile.validation";

import type {
  PersonalDetails,
  UpdatePersonalDetails,
} from "@/features/users/types/profile.types";

interface AccountInformationFormProps {
  initialValues: PersonalDetails;

  onSave: (data: UpdatePersonalDetails) => Promise<void>;

  onCancel: () => void;
}

export function AccountInformationForm({
  initialValues,
  onSave,
  onCancel,
}: AccountInformationFormProps) {
  const id = useId();

  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,

    formState: { errors, isDirty, isSubmitting },
  } = useForm<PersonalDetails>({
    defaultValues: initialValues,
    mode: "onBlur",
  });

  const fields = [
    {
      name: "firstName",
      label: "Nombre",
      placeholder: "Ingresá tu nombre",
      icon: UserRound,
      max: 100,
      autoComplete: "given-name",
      inputMode: "text",

      validate: (value: string) => validateName(value, initialValues.firstName),
    },
    {
      name: "lastName",
      label: "Apellido",
      placeholder: "Ingresá tu apellido",
      icon: UserRound,
      max: 100,
      autoComplete: "family-name",
      inputMode: "text",

      validate: (value: string) => validateName(value, initialValues.lastName),
    },
    {
      name: "dni",
      label: "DNI",
      placeholder: "Número de documento",
      icon: IdCard,
      max: 8,
      autoComplete: "off",
      inputMode: "numeric",

      validate: validateDni,
    },
    {
      name: "phone",
      label: "Teléfono",
      placeholder: "+54 341 ...",
      icon: Phone,
      max: 30,
      autoComplete: "tel",
      inputMode: "tel",

      validate: validatePhone,
    },
    {
      name: "username",
      label: "Nombre de usuario",
      placeholder: "Ingresá tu usuario",
      icon: AtSign,
      max: 100,
      autoComplete: "username",
      inputMode: "text",

      validate: validateUsername,
    },
  ] as const;

  const submit = handleSubmit(async (values) => {
    setError("");

    const changes = getProfileChanges(initialValues, values);

    if (!Object.keys(changes).length) {
      onCancel();
      return;
    }

    try {
      await onSave(changes);
    } catch (error) {
      setError(getProfileErrorMessage(error));
    }
  });

  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      {/* Personal information fields */}

      <div className="grid min-w-0 gap-5 sm:grid-cols-2">
        {fields.map(
          ({
            name,
            label,
            placeholder,
            icon: Icon,
            max,
            validate,
            autoComplete,
            inputMode,
          }) => (
            <div key={name} className="min-w-0 space-y-2">
              <label
                htmlFor={`${id}-${name}`}
                className="
                  flex items-center gap-2

                  text-sm font-medium
                  text-slate-700

                  dark:text-slate-200
                "
              >
                <Icon className="size-4 text-brand-text" />

                {label}
              </label>

              <Input
                id={`${id}-${name}`}
                placeholder={placeholder}
                maxLength={max}
                autoComplete={autoComplete}
                inputMode={inputMode}
                disabled={isSubmitting}
                aria-invalid={Boolean(errors[name])}
                aria-describedby={
                  errors[name] ? `${id}-${name}-error` : undefined
                }
                {...register(name, { validate })}
                className="
                  h-11 min-w-0 rounded-xl

                  border-slate-200
                  bg-slate-50/70 px-4

                  focus-visible:border-brand
                  focus-visible:ring-brand/20

                  dark:border-slate-700
                  dark:bg-slate-800/50
                "
              />

              {errors[name] && (
                <p
                  id={`${id}-${name}-error`}
                  role="alert"
                  className="text-xs text-destructive"
                >
                  {errors[name]?.message}
                </p>
              )}
            </div>
          ),
        )}
      </div>

      {/* Error message */}

      {error && (
        <div
          role="alert"
          className="
            flex items-start gap-3

            rounded-xl border border-red-200
            bg-red-50 p-3 text-sm text-red-700

            dark:border-red-900/50
            dark:bg-red-950/30
            dark:text-red-400
          "
        >
          <AlertCircle className="mt-0.5 size-4 shrink-0" />

          <span>{error}</span>
        </div>
      )}

      {/* Form actions */}

      <div
        className="
          flex flex-wrap items-center
          justify-between gap-3

          border-t border-slate-100 pt-5

          dark:border-slate-800
        "
      >
        <p className="text-xs text-muted-foreground">
          {isDirty
            ? "Tenés cambios sin guardar."
            : "No hay cambios pendientes."}
        </p>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={isSubmitting}
            onClick={onCancel}
            className="
              h-10 cursor-pointer gap-2
              rounded-xl px-4
            "
          >
            <X className="size-4" />
            Cancelar
          </Button>

          <Button
            type="submit"
            disabled={!isDirty || isSubmitting}
            className="
              h-10 cursor-pointer gap-2

              rounded-xl bg-brand px-5
              text-brand-foreground shadow-sm

              hover:bg-brand-hover

              transition-colors
            "
          >
            {isSubmitting ? (
              <LoaderCircle className="size-4 animate-spin" />
            ) : (
              <Check className="size-4" />
            )}

            {isSubmitting ? "Guardando..." : "Guardar cambios"}
          </Button>
        </div>
      </div>
    </form>
  );
}
