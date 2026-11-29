import { useState } from "react";
import { returnPath } from "@/features/auth/returnPath";
import { useAppDispatch } from "@/app/hooks";
import { setSession } from "@/features/auth/authSlice";
import { useRegisterMutation, authError } from "@/features/auth/authApi";

import { toast } from "sonner";
import { useForm } from "react-hook-form";
import { useNavigate, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";

import {
  User,
  UserRound,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

import { Input } from "@/components/ui/input";

import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";

import { Button } from "@/components/ui/button";
import { LoadingButton } from "@/components/common/LoadingButton";

interface RegisterFormValues {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
  name: string;
  surname: string;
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

const passwordButtonStyles = cn(
  "absolute top-1/2 right-2",
  "flex size-9 -translate-y-1/2",
  "items-center justify-center",
  "rounded-lg cursor-pointer",
  "text-slate-500",
  "transition-colors duration-200",
  "hover:bg-slate-100 hover:text-slate-800",
  "dark:text-slate-400",
  "dark:hover:bg-slate-700",
  "dark:hover:text-slate-100",
);

export default function RegisterForm() {
  const router = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [registerAccount, { isLoading, reset }] = useRegisterMutation();

  const {
    register,
    getValues,
    setError,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>();

  const onSubmit = async (data: RegisterFormValues) => {
    if (data.password !== data.confirmPassword) {
      setError("confirmPassword", {
        message: "Las contraseñas no coinciden",
      });

      return;
    }

    try {
      const session = await registerAccount({
        username: data.username,
        email: data.email,
        password: data.password,
        firstName: data.name,
        lastName: data.surname,
      }).unwrap();

      dispatch(setSession(session));

      toast.success("¡Tu cuenta fue creada correctamente!");

      router(returnPath(location.state), {
        replace: true,
      });
    } catch (error) {
      toast.error(authError(error));
    } finally {
      reset();
    }
  };

  const handleLoginRedirect = () => {
    router("/login", {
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
        backdrop-blur-xl sm:p-9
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
          Creá tu cuenta
        </h2>

        <p
          className="
            mt-2 text-sm leading-relaxed
            text-slate-600 dark:text-slate-300
          "
        >
          Completá tus datos para empezar a usar MediFind.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="space-y-7">
          {/* Personal information */}
          <section>
            <div className="mb-4 flex items-center gap-2.5">
              <div
                className="
                  flex size-9 items-center justify-center
                  rounded-lg bg-[#2b9ad5]/10
                "
              >
                <UserRound className="size-5 text-[#1679ae] dark:text-[#65c5f5]" />
              </div>

              <h3 className="font-semibold text-slate-800 dark:text-slate-100">
                Datos personales
              </h3>
            </div>

            <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* First name */}
              <Field data-invalid={!!errors.name} className="gap-2">
                <FieldLabel htmlFor="register-name" className={labelStyles}>
                  Nombre
                </FieldLabel>

                <div className="relative">
                  <User aria-hidden="true" className={inputIconStyles} />

                  <Input
                    id="register-name"
                    type="text"
                    autoComplete="given-name"
                    placeholder="Tu nombre"
                    disabled={isLoading}
                    className={inputStyles}
                    {...register("name", {
                      required: "El nombre es requerido",
                    })}
                    aria-invalid={!!errors.name}
                  />
                </div>

                <FieldError errors={[errors.name]} />
              </Field>

              {/* Last name */}
              <Field data-invalid={!!errors.surname} className="gap-2">
                <FieldLabel htmlFor="register-surname" className={labelStyles}>
                  Apellido
                </FieldLabel>

                <div className="relative">
                  <User aria-hidden="true" className={inputIconStyles} />

                  <Input
                    id="register-surname"
                    type="text"
                    autoComplete="family-name"
                    placeholder="Tu apellido"
                    disabled={isLoading}
                    className={inputStyles}
                    {...register("surname", {
                      required: "El apellido es requerido",
                    })}
                    aria-invalid={!!errors.surname}
                  />
                </div>

                <FieldError errors={[errors.surname]} />
              </Field>
            </FieldGroup>
          </section>

          {/* Section separator */}
          <div className="h-px bg-slate-200 dark:bg-slate-700" />

          {/* Account information */}
          <section>
            <div className="mb-4 flex items-center gap-2.5">
              <div
                className="
                  flex size-9 items-center justify-center
                  rounded-lg bg-[#2b9ad5]/10
                "
              >
                <ShieldCheck className="size-5 text-[#1679ae] dark:text-[#65c5f5]" />
              </div>

              <h3 className="font-semibold text-slate-800 dark:text-slate-100">
                Datos de acceso
              </h3>
            </div>

            <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {/* Username */}
              <Field data-invalid={!!errors.username} className="gap-2">
                <FieldLabel htmlFor="register-username" className={labelStyles}>
                  Usuario
                </FieldLabel>

                <div className="relative">
                  <User aria-hidden="true" className={inputIconStyles} />

                  <Input
                    id="register-username"
                    type="text"
                    autoComplete="username"
                    placeholder="Tu usuario"
                    disabled={isLoading}
                    className={inputStyles}
                    {...register("username", {
                      required: "El usuario es requerido",
                      minLength: {
                        value: 3,
                        message: "Mínimo 3 caracteres",
                      },
                    })}
                    aria-invalid={!!errors.username}
                  />
                </div>

                <FieldError errors={[errors.username]} />
              </Field>

              {/* Email */}
              <Field data-invalid={!!errors.email} className="gap-2">
                <FieldLabel htmlFor="register-email" className={labelStyles}>
                  Correo electrónico
                </FieldLabel>

                <div className="relative">
                  <Mail aria-hidden="true" className={inputIconStyles} />

                  <Input
                    id="register-email"
                    type="email"
                    autoComplete="email"
                    placeholder="nombre@email.com"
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
                <FieldLabel htmlFor="register-password" className={labelStyles}>
                  Contraseña
                </FieldLabel>

                <div className="relative">
                  <LockKeyhole aria-hidden="true" className={inputIconStyles} />

                  <Input
                    id="register-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Mínimo 6 caracteres"
                    disabled={isLoading}
                    className={cn(inputStyles, "pr-12")}
                    {...register("password", {
                      required: "La contraseña es requerida",
                      minLength: {
                        value: 6,
                        message: "Mínimo 6 caracteres",
                      },
                    })}
                    aria-invalid={!!errors.password}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                    }
                    className={passwordButtonStyles}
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

              {/* Confirm password */}
              <Field data-invalid={!!errors.confirmPassword} className="gap-2">
                <FieldLabel
                  htmlFor="register-password-confirmation"
                  className={labelStyles}
                >
                  Confirmar contraseña
                </FieldLabel>

                <div className="relative">
                  <LockKeyhole aria-hidden="true" className={inputIconStyles} />

                  <Input
                    id="register-password-confirmation"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Repetí tu contraseña"
                    disabled={isLoading}
                    className={cn(inputStyles, "pr-12")}
                    {...register("confirmPassword", {
                      required: "Confirmá la contraseña",
                      validate: (value) =>
                        value === getValues("password") ||
                        "Las contraseñas no coinciden",
                    })}
                    aria-invalid={!!errors.confirmPassword}
                  />

                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={
                      showConfirmPassword
                        ? "Ocultar confirmación de contraseña"
                        : "Mostrar confirmación de contraseña"
                    }
                    className={passwordButtonStyles}
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="size-5" />
                    ) : (
                      <Eye className="size-5" />
                    )}
                  </button>
                </div>

                <FieldError errors={[errors.confirmPassword]} />
              </Field>
            </FieldGroup>
          </section>

          {/* Submit */}
          <LoadingButton
            type="submit"
            isLoading={isLoading}
            loadingLabel="Creando cuenta..."
            className="
              h-12 w-full rounded-xl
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
            Crear cuenta
            <ArrowRight className="ml-1 size-4" />
          </LoadingButton>
        </div>
      </form>

      {/* Login */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-1.5 text-sm">
        <span className="text-slate-600 dark:text-slate-300">
          ¿Ya tenés una cuenta?
        </span>

        <button
          type="button"
          onClick={handleLoginRedirect}
          disabled={isLoading}
          className="
            font-semibold text-[#1679ae]
            transition-colors duration-200
            hover:text-[#126995]
            hover:underline
            dark:text-[#65c5f5]
            dark:hover:text-sky-300
            cursor-pointer
          "
        >
          Iniciá sesión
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
