import { createContext } from "react";

import type { AuthDialogContextValue } from "../types/authDialog.types";

export const AuthDialogContext = createContext<AuthDialogContextValue | null>(
  null,
);
