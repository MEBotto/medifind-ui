import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react(), tailwindcss()],

  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },

  server: {
    port: 3001,

    proxy: {
      "/api": {
        target: "http://localhost:3000",
        changeOrigin: true,
      },
    },
  },

  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          const moduleId = id.replace(/\\/g, "/");

          if (!moduleId.includes("/node_modules/")) {
            return;
          }

          // React runtime
          if (/\/node_modules\/(react|react-dom|scheduler)\//.test(moduleId)) {
            return "vendor-react";
          }

          // Routing
          if (
            /\/node_modules\/(react-router|react-router-dom)\//.test(moduleId)
          ) {
            return "vendor-router";
          }

          // Redux and state management
          if (
            /\/node_modules\/(@reduxjs\/toolkit|redux|react-redux|redux-persist|redux-thunk|immer|reselect|use-sync-external-store)\//.test(
              moduleId,
            )
          ) {
            return "vendor-redux";
          }
        },
      },
    },
  },
});
