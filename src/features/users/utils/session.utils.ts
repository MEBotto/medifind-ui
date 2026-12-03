import type { SessionDevice } from "@/features/users/types/session.types";

export function getSessionDevice(userAgent: string | null): SessionDevice {
  if (!userAgent) {
    return {
      browser: "Navegador desconocido",
      os: "Sistema desconocido",
      type: "unknown",
    };
  }

  const ua = userAgent.toLowerCase();

  let browser = "Otro navegador";
  let os = "Otro sistema";

  let type: SessionDevice["type"] = "desktop";

  // Browser

  if (/edg\/|edga\/|edgios\//.test(ua)) {
    browser = "Microsoft Edge";
  } else if (/opr\/|opera/.test(ua)) {
    browser = "Opera";
  } else if (/samsungbrowser/.test(ua)) {
    browser = "Samsung Internet";
  } else if (/firefox|fxios/.test(ua)) {
    browser = "Firefox";
  } else if (/chrome|crios/.test(ua)) {
    browser = "Chrome";
  } else if (/safari/.test(ua)) {
    browser = "Safari";
  }

  // Operating system and device

  if (/ipad/.test(ua)) {
    os = "iPadOS";
    type = "tablet";
  } else if (/iphone|ipod/.test(ua)) {
    os = "iOS";
    type = "mobile";
  } else if (/android/.test(ua)) {
    os = "Android";
    type = /mobile/.test(ua) ? "mobile" : "tablet";
  } else if (/windows/.test(ua)) {
    os = "Windows";
  } else if (/macintosh|mac os x/.test(ua)) {
    os = "macOS";
  } else if (/cros/.test(ua)) {
    os = "ChromeOS";
  } else if (/linux/.test(ua)) {
    os = "Linux";
  } else {
    type = "unknown";
  }

  return {
    browser,
    os,
    type,
  };
}

export function formatSessionDate(value: string | null): string {
  if (!value) {
    return "No disponible";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "No disponible";
  }

  return new Intl.DateTimeFormat("es-AR", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

export function getSessionErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "data" in error) {
    const data = error.data;

    if (typeof data === "object" && data !== null && "code" in data) {
      switch (data.code) {
        case "SESSION_UPGRADE_REQUIRED":
          return "Volvé a iniciar sesión para administrar tus dispositivos.";

        case "SESSION_CURRENT":
          return "Para cerrar tu sesión actual, utilizá la opción Cerrar sesión.";

        case "SESSION_NOT_FOUND":
          return "La sesión seleccionada ya no está disponible.";

        case "SESSION_CHANGED":
          return "Tu sesión cambió. Volvé a iniciar sesión.";
      }
    }
  }

  return "No se pudo completar la operación. Intentá nuevamente.";
}
