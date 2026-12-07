import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const GITHUB_PAGES_BASE = "/Vagas-TI/";
const SPREADSHEET_LIBRARY_SIZE_KB = 1000;

export default defineConfig(({ mode }) => ({
  base: mode === "pages" ? GITHUB_PAGES_BASE : "/",
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: SPREADSHEET_LIBRARY_SIZE_KB,
  },
  server: {
    proxy: {
      "/api": "http://localhost:8000",
    },
  },
}));
