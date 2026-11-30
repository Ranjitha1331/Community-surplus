import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

const projectRoot = fileURLToPath(new URL(".", import.meta.url));

export default defineConfig({
  root: projectRoot,
  plugins: [react()],
  server: {
    host: "127.0.0.1",
    port: 5173,
    open: false,
    fs: { strict: true, allow: [projectRoot] }
  }
});
