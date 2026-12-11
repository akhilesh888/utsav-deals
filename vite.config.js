
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],

  server: {
    watch: {
      usePolling: true,
    },

    proxy: {
      "/wc-api": {
        target: "http://utsavdeals.local",
        changeOrigin: true,
        rewrite: (path) =>
          path.replace(/^\/wc-api/, "/wp-json/wc/store/v1"),
      },

      "/ud-api": {
        target: "http://utsavdeals.local",
        changeOrigin: true,
        rewrite: (path) =>
          path.replace(/^\/ud-api/, "/wp-json/ud/v1"),
      },
            "/wp-api": {
                target: "http://utsavdeals.local",
                changeOrigin: true,
                rewrite: (path) => path.replace(/^\/wp-api/, "/wp-json/wp/v2"),
      },
    },
  },
});
