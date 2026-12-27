import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig({
  // Dominio propio sirve desde /; los previews de Pages usan /<repo>/.
  base: process.env.GITHUB_PAGES === "true" && !process.env.CUSTOM_DOMAIN
    ? `/${process.env.GITHUB_REPOSITORY?.split("/")[1] ?? ""}/`
    : "/",
  plugins: [
    react(),
    VitePWA({
      injectRegister: false,
      manifest: {
        name: "Alon Casino",
        short_name: "Alon Casino",
        theme_color: "#090e18",
        background_color: "#090e18",
        display: "standalone",
        icons: [192, 512].map((size) => ({
          src: "./icon" + size + ".png",
          sizes: size + "x" + size,
          type: "image/png",
        })),
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,jpg,svg,png,woff2}"],
        clientsClaim: true,
      },
    }),
  ],
});
