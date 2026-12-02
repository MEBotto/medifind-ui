import { StrictMode } from "react";

import { createRoot } from "react-dom/client";

import { Provider } from "react-redux";

import { BrowserRouter } from "react-router-dom";

import { PersistGate } from "redux-persist/integration/react";

import { store, persistor } from "@/app/store";

import NotificationStream from "@/features/notifications/NotificationStream";

import SessionExpiry from "@/features/auth/SessionExpiry";

import { CartSyncProvider } from "@/features/cart/CartSyncProvider";

import { ThemeProvider } from "@/components/ui/theme-provider";

import { PageLoader } from "@/components/common/PageLoader";

import App from "./App";

import "./index.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Provider store={store}>
      <ThemeProvider defaultTheme="light" storageKey="vite-ui-theme">
        <PersistGate
          loading={<PageLoader fullScreen label="Restaurando aplicación..." />}
          persistor={persistor}
        >
          <SessionExpiry />

          <NotificationStream />

          <BrowserRouter>
            <CartSyncProvider>
              <App />
            </CartSyncProvider>
          </BrowserRouter>
        </PersistGate>
      </ThemeProvider>
    </Provider>
  </StrictMode>,
);
