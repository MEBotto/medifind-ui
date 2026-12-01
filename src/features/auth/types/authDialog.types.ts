import type { Session } from "../authSlice";

export type AuthDialogReason =
  | "login"
  | "favorites"
  | "checkout"
  | "orders"
  | "account";

export interface AuthDialogOptions {
  reason?: AuthDialogReason;

  title?: string;

  description?: string;

  onSuccess?: (session: Session) => void | Promise<void>;
}

export interface AuthDialogContextValue {
  openAuthDialog: (options?: AuthDialogOptions) => void;

  closeAuthDialog: () => void;

  isOpen: boolean;
}
