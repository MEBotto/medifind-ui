const labels: Record<string, string> = {
  ADMIN: "Administrador",
  PHARMACIST: "Farmacéutico",
  CUSTOMER: "Cliente",
};
export function getRoleLabel(role?: string | null): string {
  return labels[role ?? ""] ?? "Usuario";
}
