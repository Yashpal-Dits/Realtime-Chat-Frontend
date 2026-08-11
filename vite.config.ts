import path from "path";
import { fileURLToPath } from "url";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { viteSingleFile } from "vite-plugin-singlefile";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Point this at your running NestJS backend.
const BACKEND_TARGET = process.env.BACKEND_URL || "http://localhost:4000";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), viteSingleFile()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  server: {
    port: 5173,
    strictPort: false, // will pick 5174 if 5173 is busy
    // Proxy API + Socket.IO through Vite dev server to avoid CORS issues.
    // Requests to /api/* and /socket.io/* are forwarded to the backend while the
    // browser sees them as same-origin — no CORS headers needed on the backend.
    proxy: {
      "/api": {
        target: BACKEND_TARGET,
        changeOrigin: true,
        secure: false,
      },
      "/socket.io": {
        target: BACKEND_TARGET,
        changeOrigin: true,
        secure: false,
        ws: true, // websocket proxying
      },
    },
  },
});
