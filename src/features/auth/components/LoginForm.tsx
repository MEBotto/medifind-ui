import { useState } from "react";
import { returnPath } from "@/features/auth/returnPath";
import { useAppDispatch } from "@/app/hooks";
import { setSession } from "@/features/auth/authSlice";
import { useLoginMutation, authError } from "@/features/auth/authApi";
import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { useNavigate, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";

import { Mail, LockKeyhole, Eye, EyeOff, ArrowRight } from "lucide-react";

import { Input } from "@/components/ui/input";

import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";

import { Button } from "@/components/ui/button";
import { LoadingButton } from "@/components/common/LoadingButton";

interface LoginFormValues {
  email: string;
  password: string;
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

export default function LoginForm() {
  const router = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();

  const [showPassword, setShowPassword] = useState(false);

  const [login, { isLoading, reset }] = useLoginMutation();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>();

  const onSubmit = async (data: LoginFormValues) => {
    try {
      const session = await login(data).unwrap();

      dispatch(setSession(session));

      router(returnPath(location.state), {
        replace: true,
      });
    } catch (error) {
      toast.error(authError(error));
    } finally {
      reset();
    }
  };

  const handleCreateAccount = () => {
    router("/register", {
      state: location.state,
    });
  };

  const handleContinueAsGuest = () => {
    router("/dashboard", {
      replace: true,
    });
  };

  return (
    <div
      className="
        w-full rounded-3xl
        border border-white/80
        bg-white/95 text-slate-900
        p-6 shadow-2xl shadow-slate-900/10
        backdrop-blur-xl
        sm:p-9
        dark:border-slate-700
        dark:bg-slate-800/95
        dark:text-slate-100
        dark:shadow-black/20
      "
    >
      {/* Header */}
      <div className="mb-8">
        <h2
          className="
            text-3xl font-bold tracking-tight
            text-slate-900 dark:text-white
          "
        >
          ¡Bienvenido!
        </h2>

        <p
          className="
            mt-2 text-sm leading-relaxed
            text-slate-600 dark:text-slate-300
          "
        >
          Iniciá sesión para acceder a tu cuenta de MediFind.
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <FieldGroup className="gap-5">
          {/* Email */}
          <Field data-invalid={!!errors.email} className="gap-2">
            <FieldLabel htmlFor="login-email" className={labelStyles}>
              Correo electrónico
            </FieldLabel>

            <div className="relative">
              <Mail aria-hidden="true" className={inputIconStyles} />

              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="nombre@ejemplo.com"
                disabled={isLoading}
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
            <FieldLabel htmlFor="login-password" className={labelStyles}>
              Contraseña
            </FieldLabel>

            <div className="relative">
              <LockKeyhole aria-hidden="true" className={inputIconStyles} />

              <Input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Ingresá tu contraseña"
                disabled={isLoading}
                className={cn(inputStyles, "pr-12")}
                {...register("password", {
                  required: "La contraseña es requerida",
                })}
                aria-invalid={!!errors.password}
              />

              {/* Show / hide password */}
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                }
                className="
                  absolute top-1/2 right-2
                  flex size-9 -translate-y-1/2
                  items-center justify-center
                  rounded-lg cursor-pointer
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
            isLoading={isLoading}
            loadingLabel="Iniciando sesión..."
            className="
              mt-2 h-12 w-full rounded-xl
              bg-[#1679ae] text-base
              font-semibold text-white
              shadow-md shadow-sky-500/20
              transition-all duration-200
              hover:bg-[#126995]
              active:scale-[0.98]
              cursor-pointer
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
          disabled={isLoading}
          className="
            font-semibold
            text-[#1679ae]
            transition-colors duration-200
            hover:text-[#126995]
            hover:underline
            dark:text-[#65c5f5]
            dark:hover:text-sky-300
            cursor-pointer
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
        disabled={isLoading}
        className="
          h-12 w-full rounded-xl
          border-slate-300
          bg-transparent
          text-sm font-medium text-slate-700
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
          cursor-pointer
        "
      >
        Continuar como visitante
        <ArrowRight className="ml-1 size-4" />
      </Button>
    </div>
  );
}
