import { resolve } from "node:path";
import { defineConfig } from "vite";

// Two pages: the landing page (web/) and the full editor (web/editor/).
export default defineConfig({
  root: "web",
  base: "./",
  build: {
    outDir: "../dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        landing: resolve(import.meta.dirname, "web/index.html"),
        editor: resolve(import.meta.dirname, "web/editor/index.html"),
      },
    },
  },
});
