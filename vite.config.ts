import { defineConfig } from "vite";

// Keep the generated delivery table cacheable across lesson-only edits.
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.endsWith("/src/data.json")) return "deliveries";
        },
      },
    },
  },
});
