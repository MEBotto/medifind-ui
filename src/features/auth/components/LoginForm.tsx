import { useId, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate, useLocation } from "react-router-dom";

import {
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
} from "lucide-react";

import { useAppDispatch } from "@/app/hooks";

import { setSession, type Session } from "@/features/auth/authSlice";

import { useLoginMutation, authError } from "@/features/auth/authApi";

import { returnPath } from "@/features/auth/returnPath";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LoadingButton } from "@/components/common/LoadingButton";

import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";

import { cn } from "@/lib/utils";

interface LoginFormValues {
  email: string;
  password: string;
}

interface LoginFormProps {
  variant?: "page" | "dialog";

  onSuccess?: (session: Session) => void;

  onCancel?: () => void;

  onLoadingChange?: (loading: boolean) => void;
}

const inputStyles = cn(
  "h-12 rounded-xl pl-11",
  "border-slate-300 bg-white",
  "text-slate-900 placeholder:text-slate-500",
  "transition-colors duration-200",
  "focus-visible:border-[#2b9ad5]",
  "focus-visible:ring-[#2b9ad5]/20",
  "dark:border-slate-600",
  "dark:bg-slate-900/80",
  "dark:text-slate-100",
  "dark:placeholder:text-slate-400",
);

const labelStyles = cn(
  "text-sm font-semibold",
  "text-slate-700 dark:text-slate-200",
);

const inputIconStyles = cn(
  "pointer-events-none absolute top-1/2 left-3.5",
  "size-5 -translate-y-1/2",
  "text-slate-500 dark:text-slate-400",
);

export default function LoginForm({
  variant = "page",
  onSuccess,
  onCancel,
  onLoadingChange,
}: LoginFormProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();

  const emailId = useId();
  const passwordId = useId();

  const isDialog = variant === "dialog";

  const [showPassword, setShowPassword] = useState(false);

  const [submitError, setSubmitError] = useState<string | null>(null);

  const [login, { isLoading }] = useLoginMutation();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>();

  const isBusy = isLoading || isSubmitting;

  const onSubmit = async (data: LoginFormValues) => {
    setSubmitError(null);
    onLoadingChange?.(true);

    let session: Session;

    try {
      session = await login({
        email: data.email.trim(),
        password: data.password,
      }).unwrap();

      dispatch(setSession(session));
    } catch (error) {
      setSubmitError(authError(error));
      return;
    } finally {
      onLoadingChange?.(false);
    }

    if (isDialog) {
      onSuccess?.(session);
      return;
    }

    navigate(
      session.user.role === "ADMIN" ? "/admin" : returnPath(location.state),
      {
        replace: true,
      },
    );
  };

  const handleCreateAccount = () => {
    if (isDialog) {
      onCancel?.();

      navigate("/register", {
        state: {
          from: location.pathname + location.search + location.hash,
        },
      });

      return;
    }

    navigate("/register", {
      state: location.state,
    });
  };

  const handleContinueAsGuest = () => {
    if (isDialog) {
      onCancel?.();
      return;
    }

    navigate("/dashboard", {
      replace: true,
    });
  };

  return (
    <div
      className={cn(
        "w-full text-slate-900 dark:text-slate-100",

        !isDialog &&
          `
            rounded-3xl border border-white/80
            bg-white/95 p-6
            shadow-2xl shadow-slate-900/10
            backdrop-blur-xl sm:p-9

            dark:border-slate-700
            dark:bg-slate-800/95
            dark:shadow-black/20
          `,
      )}
    >
      {/* Page header */}
      {!isDialog && (
        <div className="mb-8">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            ¡Bienvenido!
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Iniciá sesión para acceder a tu cuenta de MediFind.
          </p>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <FieldGroup className="gap-5">
          {/* Authentication error */}
          {submitError && (
            <div
              role="alert"
              className="
                flex items-start gap-3
                rounded-xl border border-red-200
                bg-red-50 p-3 text-sm
                text-red-700

                dark:border-red-900
                dark:bg-red-950/40
                dark:text-red-400
              "
            >
              <AlertCircle className="mt-0.5 size-4 shrink-0" />

              <span>{submitError}</span>
            </div>
          )}

          {/* Email */}
          <Field data-invalid={!!errors.email} className="gap-2">
            <FieldLabel htmlFor={emailId} className={labelStyles}>
              Correo electrónico
            </FieldLabel>

            <div className="relative">
              <Mail aria-hidden="true" className={inputIconStyles} />

              <Input
                id={emailId}
                type="email"
                autoComplete="email"
                placeholder="nombre@ejemplo.com"
                disabled={isBusy}
                className={inputStyles}
                {...register("email", {
                  required: "El email es requerido",

                  pattern: {
                    value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,

                    message: "Email inválido",
                  },
                })}
                aria-invalid={!!errors.email}
              />
            </div>

            <FieldError errors={[errors.email]} />
          </Field>

          {/* Password */}
          <Field data-invalid={!!errors.password} className="gap-2">
            <FieldLabel htmlFor={passwordId} className={labelStyles}>
              Contraseña
            </FieldLabel>

            <div className="relative">
              <LockKeyhole aria-hidden="true" className={inputIconStyles} />

              <Input
                id={passwordId}
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Ingresá tu contraseña"
                disabled={isBusy}
                className={cn(inputStyles, "pr-12")}
                {...register("password", {
                  required: "La contraseña es requerida",
                })}
                aria-invalid={!!errors.password}
              />

              <button
                type="button"
                onClick={() => setShowPassword((previous) => !previous)}
                aria-label={
                  showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                }
                className="
                  absolute top-1/2 right-2
                  flex size-9 -translate-y-1/2
                  cursor-pointer items-center
                  justify-center rounded-lg

                  text-slate-500
                  transition-colors duration-200

                  hover:bg-slate-100
                  hover:text-slate-800

                  dark:text-slate-400
                  dark:hover:bg-slate-700
                  dark:hover:text-slate-100
                "
              >
                {showPassword ? (
                  <EyeOff className="size-5" />
                ) : (
                  <Eye className="size-5" />
                )}
              </button>
            </div>

            <FieldError errors={[errors.password]} />
          </Field>

          {/* Submit */}
          <LoadingButton
            type="submit"
            isLoading={isBusy}
            loadingLabel="Iniciando sesión..."
            className="
              mt-2 h-12 w-full cursor-pointer
              rounded-xl bg-[#1679ae]
              text-base font-semibold text-white
              shadow-md shadow-sky-500/20

              transition-all duration-200
              hover:bg-[#126995]
              active:scale-[0.98]

              dark:bg-[#1679ae]
              dark:text-white
              dark:hover:bg-[#126995]
            "
          >
            Iniciar sesión
            <ArrowRight className="ml-1 size-4" />
          </LoadingButton>
        </FieldGroup>
      </form>

      {/* Register */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-1.5 text-sm">
        <span className="text-slate-600 dark:text-slate-300">
          ¿Todavía no tenés cuenta?
        </span>

        <button
          type="button"
          onClick={handleCreateAccount}
          disabled={isBusy}
          className="
            cursor-pointer font-semibold
            text-[#1679ae]
            transition-colors duration-200

            hover:text-[#126995]
            hover:underline

            dark:text-[#65c5f5]
            dark:hover:text-sky-300
          "
        >
          Registrate
        </button>
      </div>

      {/* Separator */}
      <div className="my-6 flex items-center gap-4">
        <div className="h-px flex-1 bg-slate-200 dark:bg-slate-600" />

        <span className="text-xs text-slate-500 dark:text-slate-400">o</span>

        <div className="h-px flex-1 bg-slate-200 dark:bg-slate-600" />
      </div>

      {/* Guest access */}
      <Button
        type="button"
        variant="outline"
        onClick={handleContinueAsGuest}
        disabled={isBusy}
        className="
          h-12 w-full cursor-pointer
          rounded-xl border-slate-300
          bg-transparent text-sm
          font-medium text-slate-700

          transition-colors duration-200

          hover:border-[#2b9ad5]/40
          hover:bg-[#2b9ad5]/10
          hover:text-[#1679ae]

          dark:border-slate-600
          dark:bg-transparent
          dark:text-slate-200
          dark:hover:border-[#65c5f5]/40
          dark:hover:bg-[#2b9ad5]/10
          dark:hover:text-[#65c5f5]
        "
      >
        Continuar como visitante
        <ArrowRight className="ml-1 size-4" />
      </Button>
    </div>
  );
}
