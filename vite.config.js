import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" makes the built site work from any URL path, so the repo name does not matter
export default defineConfig({
  plugins: [react()],
  base: "./",
});
