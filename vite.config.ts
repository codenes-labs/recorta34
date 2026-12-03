import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";

// Build: TanStack Start SSR empacotado pelo nitro para Cloudflare Workers (.output/).
// Não adicionar compressão nem ssr.external: o Worker não resolve módulos em runtime
// e o Cloudflare já comprime na borda.
export default defineConfig(({ command }) => ({
  server: {
    host: "0.0.0.0",
    port: Number(process.env["PORT_INTERNAL"] ?? 5180),
    strictPort: true,
  },
  resolve: {
    tsconfigPaths: true,
    dedupe: ["react", "react-dom", "@tanstack/react-router", "@tanstack/react-start"],
  },
  plugins: [
    tailwindcss(),
    // Entrada do servidor em src/server.ts (wrapper de erros do SSR).
    tanstackStart({ server: { entry: "server" } }),
    ...(command === "build" ? [nitro({ preset: "cloudflare-module" })] : []),
    viteReact(),
  ],
}));
