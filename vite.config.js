import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig({
  build: {
    outDir: "dist",
    rolldownOptions: {
      input: resolve(__dirname, "src/content.js"),
      output: {
        entryFileNames: "content.js",
        format: "iife",
        codeSplitting: false,
      },
    },
  },
});
