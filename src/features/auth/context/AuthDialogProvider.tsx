import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";

import { toast } from "sonner";

import { AuthDialogContext } from "./AuthDialogContext";

import { AuthRequiredDialog } from "../components/AuthRequiredDialog";

import type { AuthDialogOptions } from "../types/authDialog.types";

import type { Session } from "../authSlice";

interface AuthDialogProviderProps {
  children: ReactNode;
}

export function AuthDialogProvider({ children }: AuthDialogProviderProps) {
  const [isOpen, setIsOpen] = useState(false);

  const [isLoading, setIsLoading] = useState(false);

  const [options, setOptions] = useState<AuthDialogOptions>({});

  const optionsRef = useRef<AuthDialogOptions>({});

  const loadingRef = useRef(false);

  const openRef = useRef(false);

  // Open authentication dialog

  const openAuthDialog = useCallback((nextOptions: AuthDialogOptions = {}) => {
    if (loadingRef.current || openRef.current) {
      return;
    }

    optionsRef.current = nextOptions;

    openRef.current = true;

    setOptions(nextOptions);
    setIsOpen(true);
  }, []);

  // Close authentication dialog

  const closeAuthDialog = useCallback(() => {
    if (loadingRef.current) {
      return;
    }

    optionsRef.current = {};
    openRef.current = false;

    setIsOpen(false);
    setOptions({});
  }, []);

  // Handle loading state

  const handleLoadingChange = useCallback((loading: boolean) => {
    loadingRef.current = loading;

    setIsLoading(loading);
  }, []);

  // Handle successful authentication

  const handleSuccess = useCallback((session: Session) => {
    const callback = optionsRef.current.onSuccess;

    optionsRef.current = {};

    loadingRef.current = false;
    openRef.current = false;

    setIsLoading(false);
    setIsOpen(false);
    setOptions({});

    if (callback) {
      void Promise.resolve()
        .then(() => callback(session))
        .catch(() => {
          toast.error("Iniciaste sesión correctamente", {
            description:
              "No pudimos completar la acción pendiente. Intentá nuevamente.",
          });
        });
    }
  }, []);

  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (!open) {
        closeAuthDialog();
      }
    },
    [closeAuthDialog],
  );

  const contextValue = useMemo(
    () => ({
      isOpen,

      openAuthDialog,

      closeAuthDialog,
    }),
    [isOpen, openAuthDialog, closeAuthDialog],
  );

  return (
    <AuthDialogContext.Provider value={contextValue}>
      {children}

      <AuthRequiredDialog
        open={isOpen}
        options={options}
        isLoading={isLoading}
        onOpenChange={handleOpenChange}
        onSuccess={handleSuccess}
        onLoadingChange={handleLoadingChange}
      />
    </AuthDialogContext.Provider>
  );
}
