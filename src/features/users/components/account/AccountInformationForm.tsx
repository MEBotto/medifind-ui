import { useForm } from "react-hook-form";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { PersonalDetails } from "../../types/profile.types";

// Reusable form. The caller must provide a real persistence operation.
export function AccountInformationForm({
  initialValues,
  onSave,
  onCancel,
}: {
  initialValues: PersonalDetails;
  onSave: (data: PersonalDetails) => Promise<void>;
  onCancel: () => void;
}) {
  const id = useId();
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<PersonalDetails>({ defaultValues: initialValues });
  const fields = [
    { name: "username", label: "Nombre de usuario", max: 100, required: true },
    { name: "firstName", label: "Nombre", max: 100 },
    { name: "lastName", label: "Apellido", max: 100 },
    { name: "dni", label: "DNI", max: 20 },
    { name: "phone", label: "Teléfono", max: 30 },
  ] as const;
  return (
    <form
      className="space-y-4"
      onSubmit={handleSubmit(async (values) => {
        setError("");
        try {
          await onSave({
            username: values.username.trim(),
            firstName: values.firstName.trim(),
            lastName: values.lastName.trim(),
            dni: values.dni.trim(),
            phone: values.phone.trim(),
          });
        } catch {
          setError(
            "No se pudieron guardar los datos. Revisá la información e intentá nuevamente.",
          );
        }
      })}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        {fields.map((field) => (
          <div key={field.name} className="space-y-1.5">
            <label
              htmlFor={`${id}-${field.name}`}
              className="text-sm font-medium"
            >
              {field.label}
            </label>
            <Input
              id={`${id}-${field.name}`}
              disabled={isSubmitting}
              aria-invalid={Boolean(errors[field.name])}
              maxLength={field.max}
              inputMode={
                field.name === "dni"
                  ? "numeric"
                  : field.name === "phone"
                    ? "tel"
                    : "text"
              }
              {...register(field.name, {
                maxLength: {
                  value: field.max,
                  message: `Máximo ${field.max} caracteres`,
                },
                validate: (value) =>
                  field.name !== "username" ||
                  Boolean(value.trim()) ||
                  "Ingresá tu nombre de usuario",
              })}
            />
            {errors[field.name] && (
              <p role="alert" className="text-xs text-destructive">
                {errors[field.name]?.message}
              </p>
            )}
          </div>
        ))}
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="flex flex-wrap justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          disabled={isSubmitting}
          onClick={onCancel}
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          disabled={!isDirty || isSubmitting}
          className="bg-brand text-brand-foreground hover:bg-brand-hover"
        >
          {isSubmitting ? "Guardando…" : "Guardar cambios"}
        </Button>
      </div>
    </form>
  );
}
