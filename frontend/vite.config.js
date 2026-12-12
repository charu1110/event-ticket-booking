import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // In development, send /api calls to the backend. The browser sees one
    // origin, so the backend needs no CORS setup.
    proxy: {
      "/api": "http://localhost:5000",
    },
  },
});
