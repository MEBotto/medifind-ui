export function returnPath(state: unknown): string {
  const from = (state as { from?: unknown } | null)?.from;
  if (typeof from !== "string" || /[\\\r\n]/.test(from)) return "/dashboard";
  const allowed = /^(?:\/dashboard|\/admin)(?:\/|\?|#|$)/.test(from);
  return allowed ? from : "/dashboard";
}
