import { defineConfig } from "vite";
import process from "node:process";
import react from "@vitejs/plugin-react";
import { visualizer } from "rollup-plugin-visualizer";

export default defineConfig({
  optimizeDeps: {
    include: ["swiper/react", "swiper/modules"],
  },
  plugins: [
    {
      name: "share-image-origin",
      transformIndexHtml(html) {
        const origin = new URL(process.env.DEPLOY_PRIME_URL || process.env.URL || process.env.VITE_SITE_URL || "https://localpintu.com").origin;
        return html.replaceAll("https://localpintu.com/localpintu-share-logo-v2.png", `${origin}/localpintu-share-logo-v2.png`);
      },
    },
    react(),
    visualizer({ filename: "reports/bundle-analysis.html", template: "treemap", gzipSize: true, brotliSize: true }),
    visualizer({ filename: "reports/bundle-analysis.json", template: "raw-data", gzipSize: true, brotliSize: true }),
  ],
build: { cssCodeSplit: true, reportCompressedSize: true },
  server: {
    port: 5173,
    strictPort: true,
    proxy: {
      "/api": {
        target: "http://localhost:5031",
        changeOrigin: true,
      },
    },
  },
});
