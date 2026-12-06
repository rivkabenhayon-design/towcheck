import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base: "./" lets the built app run from any folder or sub-path
export default defineConfig({
  plugins: [react()],
  base: "./",
  server: { host: true, port: 5173 },   // host:true = reachable from a phone on the same Wi-Fi
  preview: { host: true, port: 4173 },
});
