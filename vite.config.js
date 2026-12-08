import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), svgr()],
  base: "/marina-fiori",
  // Em desenvolvimento, /api vai para a API de agendamento (pasta server/).
  server: {
    proxy: {
      "/api": "http://localhost:3333",
    },
  },
});
