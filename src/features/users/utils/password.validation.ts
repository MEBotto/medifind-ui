export const PASSWORD_MIN_LENGTH = 12;

export const PASSWORD_MAX_BYTES = 72;

export function validateNewPassword(value: string) {
  if (value.length < PASSWORD_MIN_LENGTH) {
    return "La contraseña debe tener al menos 12 caracteres.";
  }

  const bytes = new TextEncoder().encode(value).length;

  if (bytes > PASSWORD_MAX_BYTES) {
    return "La contraseña no puede superar los 72 bytes.";
  }

  return true;
}

export function validateDifferentPassword(
  currentPassword: string,
  newPassword: string,
) {
  return (
    currentPassword !== newPassword ||
    "La nueva contraseña debe ser diferente a la actual."
  );
}

export function validatePasswordConfirmation(
  password: string,
  confirmation: string,
) {
  return password === confirmation || "Las contraseñas no coinciden.";
}

export function getPasswordErrorMessage(error: unknown) {
  if (typeof error === "object" && error !== null) {
    if ("code" in error) {
      switch (error.code) {
        case "PASSWORD_CURRENT_INVALID":
          return "La contraseña actual es incorrecta.";

        case "PASSWORD_RATE_LIMIT":
          return "Demasiados intentos incorrectos. Esperá unos minutos antes de volver a intentarlo.";

        case "PASSWORD_UNCHANGED":
          return "La nueva contraseña debe ser diferente a la actual.";

        case "SESSION_CHANGED":
          return "Tu sesión cambió. Volvé a iniciar sesión.";

        case "VALIDATION_ERROR":
          return "Revisá los datos ingresados.";

        case "PASSWORD_REQUEST_UNCERTAIN":
          return "No se pudo confirmar el cambio. Antes de reintentarlo, verificá si podés iniciar sesión con la nueva contraseña.";
      }
    }

    if ("status" in error && error.status === 401) {
      return "Tu sesión expiró. Volvé a iniciar sesión.";
    }
  }

  return "No se pudo actualizar la contraseña. Intentá nuevamente.";
}
