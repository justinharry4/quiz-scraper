import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig({
  build: {
    outDir: "dist",
    rolldownOptions: {
      input: resolve(__dirname, "src/main.js"),
      output: {
        entryFileNames: "content.js",
        format: "iife",
        codeSplitting: true,
      },
    },
    // minify: "terser",
    // terserOptions: {
    //   format: {
    //     quote_style: 3,
    //   },
    // },
  },
});
