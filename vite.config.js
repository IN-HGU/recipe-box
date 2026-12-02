import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import hisnetMenu from "./api/hisnet-menu.js";

function serveHisnetMenu(server) {
  server.middlewares.use("/api/hisnet-menu", hisnetMenu);
}

export default defineConfig({
  plugins: [react(), {
    name: "local-hisnet-menu",
    configureServer: serveHisnetMenu,
    configurePreviewServer: serveHisnetMenu,
  }],
  base: "/"
});