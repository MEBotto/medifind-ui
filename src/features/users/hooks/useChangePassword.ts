import { useRef, useState } from "react";

import { useNavigate } from "react-router-dom";

import { toast } from "sonner";

import { changeMyPassword } from "@/features/users/securityApi";

import type { ProfileOwner } from "@/features/users/types/profile.types";

import type { ChangePasswordDTO } from "@/features/users/types/security.types";

export function useChangePassword(owner: ProfileOwner) {
  const navigate = useNavigate();

  const pending = useRef(false);

  const [isLoading, setIsLoading] = useState(false);

  async function changePassword(data: ChangePasswordDTO) {
    if (pending.current) return;

    pending.current = true;

    setIsLoading(true);

    try {
      const changed = await changeMyPassword(owner, data);

      if (!changed) return;

      toast.success("Contraseña actualizada", {
        description: "Volvé a iniciar sesión con tu nueva contraseña.",
      });

      navigate("/login", {
        replace: true,
      });
    } finally {
      pending.current = false;

      setIsLoading(false);
    }
  }

  return {
    changePassword,
    isLoading,
  };
}
