import { useId, useState, type ComponentProps } from "react";

import { Eye, EyeOff, LockKeyhole } from "lucide-react";

import { Input } from "@/components/ui/input";

interface AccountPasswordInputProps extends Omit<
  ComponentProps<typeof Input>,
  "type"
> {
  label: string;

  error?: string;
  description?: string;
}

export function AccountPasswordInput({
  label,
  error,
  description,
  id,
  className,
  disabled,
  ...props
}: AccountPasswordInputProps) {
  const generatedId = useId();

  const inputId = id ?? generatedId;

  const [visible, setVisible] = useState(false);

  const describedBy = [
    description ? `${inputId}-description` : null,
    error ? `${inputId}-error` : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="min-w-0 space-y-2">
      <label
        htmlFor={inputId}
        className="
          text-sm font-medium
          text-slate-700

          dark:text-slate-200
        "
      >
        {label}
      </label>

      <div className="relative">
        <LockKeyhole
          aria-hidden="true"
          className="
            pointer-events-none absolute
            left-3.5 top-1/2 size-4
            -translate-y-1/2

            text-muted-foreground
          "
        />

        <Input
          {...props}
          id={inputId}
          type={visible ? "text" : "password"}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy || undefined}
          className={`
            h-12 rounded-xl

            border-slate-200
            bg-slate-50/70

            pl-10 pr-12

            focus-visible:border-brand
            focus-visible:ring-brand/20

            dark:border-slate-700
            dark:bg-slate-800/50

            ${className ?? ""}
          `}
        />

        <button
          type="button"
          disabled={disabled}
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          aria-pressed={visible}
          aria-controls={inputId}
          onClick={() => setVisible((value) => !value)}
          className="
            absolute right-2 top-1/2
            flex size-9 -translate-y-1/2

            cursor-pointer items-center
            justify-center rounded-lg

            text-muted-foreground

            hover:bg-brand-soft
            hover:text-brand-text

            disabled:cursor-not-allowed
            disabled:opacity-50

            focus-visible:outline-2
            focus-visible:outline-brand
          "
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>

      {description && (
        <p
          id={`${inputId}-description`}
          className="text-xs text-muted-foreground"
        >
          {description}
        </p>
      )}

      {error && (
        <p
          id={`${inputId}-error`}
          role="alert"
          className="text-xs text-destructive"
        >
          {error}
        </p>
      )}
    </div>
  );
}
