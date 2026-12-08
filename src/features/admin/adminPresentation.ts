import type { UserRole } from "./adminApi";
export const roleLabels: Record<UserRole, string> = {
  ADMIN: "Administrador",
  PHARMACIST: "Farmacéutico",
  CUSTOMER: "Cliente",
};
export function roleLabel(role: string | null) {
  return role ? (roleLabels[role as UserRole] ?? role) : "Sin rol";
}
export function validPassword(value: string) {
  return value.length >= 12 && new TextEncoder().encode(value).length <= 72;
}
export function adminError(error: unknown): string {
  const e = error as { status?: number | string; data?: { message?: string } };
  const m = e?.data?.message;
  if (m === "Email or username already registered")
    return "El usuario o correo ya está registrado.";
  if (m === "Pharmacy not found")
    return "La farmacia seleccionada ya no existe.";
  if (m === "At least one active administrator is required")
    return "Debe quedar al menos un administrador activo.";
  if (m === "Cannot change your own access")
    return "No podés modificar tu propio acceso.";
  if (e?.status === 403) return "No tenés permiso para realizar esta acción.";
  if (e?.status === 401 || e?.status === "CUSTOM_ERROR")
    return "Tu sesión cambió. Volvé a iniciar sesión.";
  if (e?.status === 400) return "Revisá los datos ingresados.";
  if (e?.status === 409)
    return "Los datos cambiaron o ya existen. Actualizá e intentá nuevamente.";
  return "No pudimos completar la operación. Intentá nuevamente.";
}
