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
      // API_TARGET lets a second copy of the app point at another backend port.
      "/api": process.env.API_TARGET || "http://localhost:5000",
    },
  },
});
