import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// In development, forward /api requests to the Flask server so the browser
// sees a single origin (no CORS issues).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      "/api": "http://localhost:5000",
      "/admin": "http://localhost:5000", // server-rendered staff page
    },
  },
});
