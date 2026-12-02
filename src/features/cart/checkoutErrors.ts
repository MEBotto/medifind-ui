export interface CheckoutFailure {
  message: string;
  definitive: boolean;
  code: string | null;
}
function getErrorCode(error: unknown): string | null {
  if (typeof error !== "object" || error === null || !("data" in error))
    return null;
  const data = error.data;
  return typeof data === "object" &&
    data !== null &&
    "code" in data &&
    typeof data.code === "string"
    ? data.code
    : null;
}
export function getCheckoutFailure(error: unknown): CheckoutFailure {
  const code = getErrorCode(error);
  const failure = (message: string, definitive = false): CheckoutFailure => ({
    message,
    definitive,
    code,
  });
  if (typeof error !== "object" || error === null || !("status" in error))
    return failure(
      "No pudimos verificar el resultado de la reserva. Reintentá la misma operación.",
    );
  switch (error.status) {
    case 400:
      return failure("Los datos de la reserva no son válidos.");
    case 401:
      return failure(
        "Tu sesión expiró. Volvé a iniciar sesión para recuperar la reserva.",
      );
    case 403:
      return failure(
        "Tu cuenta no tiene permisos para realizar esta operación.",
      );
    case 409:
      switch (code) {
        case "CHECKOUT_CART_CHANGED":
          return failure(
            "El carrito cambió. Revisá los productos antes de confirmar nuevamente.",
            true,
          );
        case "CHECKOUT_LISTING_UNAVAILABLE":
          return failure(
            "Algunos medicamentos ya no están disponibles en las cantidades solicitadas. Revisá tu carrito antes de confirmar nuevamente.",
            true,
          );
        case "CHECKOUT_PROFILE_CONFLICT":
          return failure(
            "Existe un problema con tu perfil de cliente. Contactá con soporte antes de realizar otra reserva.",
            true,
          );
        case "CHECKOUT_IDEMPOTENCY_CONFLICT":
          return failure(
            "Existe un conflicto con la operación pendiente. Revisá tus pedidos o contactá con soporte antes de continuar.",
          );
        default:
          return failure(
            "No pudimos determinar el estado de la reserva. Reintentá la misma operación.",
          );
      }
    case 429:
      return failure(
        "Se realizaron demasiadas solicitudes. Esperá unos segundos y reintentá.",
      );
    case "FETCH_ERROR":
    case "TIMEOUT_ERROR":
      return failure(
        "No pudimos verificar el resultado. Reintentá la misma operación para evitar pedidos duplicados.",
      );
    case "PARSING_ERROR":
      return failure(
        "El servidor devolvió una respuesta inesperada. La reserva podría haber sido procesada.",
      );
    default:
      return failure(
        "Ocurrió un error al procesar la reserva. Podés reintentar la misma operación.",
      );
  }
}
