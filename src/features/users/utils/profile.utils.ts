import type {
  MyProfile,
  PersonalDetails,
  UpdatePersonalDetails,
} from "@/features/users/types/profile.types";

export function getPersonalDetails(profile: MyProfile): PersonalDetails {
  return {
    username: profile.username,
    firstName: profile.firstName ?? "",
    lastName: profile.lastName ?? "",
    dni: profile.dni ?? "",
    phone: profile.phone ?? "",
  };
}

export function getProfileChanges(
  initial: PersonalDetails,
  current: PersonalDetails,
): UpdatePersonalDetails {
  const changes: UpdatePersonalDetails = {};

  const username = current.username.trim();
  const firstName = current.firstName.trim();
  const lastName = current.lastName.trim();
  const dni = current.dni.trim();
  const phone = current.phone.trim();

  if (username !== initial.username.trim()) {
    changes.username = username;
  }

  if (firstName !== initial.firstName.trim()) {
    changes.firstName = firstName;
  }

  if (lastName !== initial.lastName.trim()) {
    changes.lastName = lastName;
  }

  if (dni !== initial.dni.trim()) {
    changes.dni = dni || null;
  }

  if (phone !== initial.phone.trim()) {
    changes.phone = phone || null;
  }

  return changes;
}

export function getProfileErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "data" in error) {
    const data = error.data;

    if (typeof data === "object" && data !== null && "code" in data) {
      switch (data.code) {
        case "PROFILE_USERNAME_TAKEN":
          return "El nombre de usuario ya está en uso.";

        case "PROFILE_SHARED_PERSON":
          return "Tu información está vinculada a otro registro. Contactá con soporte.";

        case "SESSION_CHANGED":
          return "Tu sesión cambió. Volvé a iniciar sesión.";

        case "VALIDATION_ERROR":
          return "Revisá los datos ingresados.";
      }
    }
  }

  return "No se pudieron guardar los cambios. Intentá nuevamente.";
}
