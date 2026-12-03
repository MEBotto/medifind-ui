export function validateUsername(value: string) {
  const normalized = value.trim();

  if (normalized.length < 3) {
    return "Ingresá al menos 3 caracteres.";
  }

  if (normalized.length > 100) {
    return "Ingresá como máximo 100 caracteres.";
  }

  return true;
}

export function validateName(value: string, initialValue: string) {
  const normalized = value.trim();

  // Existing accounts may not have this field yet.

  if (normalized === initialValue.trim()) {
    return true;
  }

  if (normalized.length < 2) {
    return "Ingresá al menos 2 caracteres.";
  }

  if (normalized.length > 100) {
    return "Ingresá como máximo 100 caracteres.";
  }

  return true;
}

export function validateDni(value: string) {
  const normalized = value.trim();

  if (!normalized) {
    return true;
  }

  if (!/^\d{7,8}$/.test(normalized) || Number(normalized) === 0) {
    return "Ingresá un DNI de 7 u 8 dígitos.";
  }

  return true;
}

export function validatePhone(value: string) {
  const normalized = value.trim();

  if (!normalized) {
    return true;
  }

  const digits = normalized.replace(/\D/g, "");

  if (
    normalized.length > 30 ||
    !/^\+?[0-9 ()-]+$/.test(normalized) ||
    digits.length < 7 ||
    digits.length > 15
  ) {
    return "Ingresá un número de teléfono válido.";
  }

  return true;
}
