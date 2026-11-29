export function returnPath(state: unknown): string {
  const from = (state as { from?: unknown } | null)?.from;
  return typeof from === "string" && (from === "/dashboard" || from.startsWith("/dashboard/")) && !/[\\\r\n]/.test(from) ? from : "/dashboard";
}
