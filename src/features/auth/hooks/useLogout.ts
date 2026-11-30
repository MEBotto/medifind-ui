import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppDispatch } from "@/app/hooks";
import { clearSession } from "@/features/auth/authSlice";
import { baseApi } from "@/services/baseApi";
import { toast } from "sonner";

export function useLogout() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const logout = async () => {
    if (isLoggingOut) return;

    setIsLoggingOut(true);

    try {
      const run = async () => {
        const response = await fetch(
          (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "") +
            "/auth/logout",
          {
            method: "POST",
            credentials: "include",
            signal: AbortSignal.timeout(15000),
          },
        );

        if (!response.ok) {
          throw new Error("Logout failed");
        }

        dispatch(clearSession());
        dispatch(baseApi.util.resetApiState());
      };

      if (navigator.locks) {
        await navigator.locks.request("medifind-auth", run);
      } else {
        await run();
      }

      navigate("/dashboard", { replace: true });
    } catch {
      toast.error("No se pudo cerrar la sesión. Intentá nuevamente.");
    } finally {
      setIsLoggingOut(false);
    }
  };

  return {
    logout,
    isLoggingOut,
  };
}
