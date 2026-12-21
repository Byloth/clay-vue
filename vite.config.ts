import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";

import Vue from "@vitejs/plugin-vue";

const _source = (path: string): string => fileURLToPath(new URL(`./src/${path}`, import.meta.url));

// Two outputs out of the same sources:
//  - `vite build`: ES modules, one per entry. Shared code stays shared, so a
//     page loading both the elements and the Vue adapter gets it once.
//  - `vite build --mode global`: a single file for a `<script>` tag.
//
// The stylesheet isn't Vite's business: Sass builds it straight from `main.scss`.
export default defineConfig(({ mode }) => ({
  build: {
    copyPublicDir: false,
    emptyOutDir: false,
    lib: (mode === "global") ?
      {
        entry: _source("index.ts"),
        name: "ClayVue",
        formats: ["iife"],
        fileName: () => "clay-vue.global.js"

      } :
      {
        entry: {
          "index": _source("index.ts"),
          "elements": _source("elements.ts"),
          "vue": _source("vue.ts")
        },
        formats: ["es"]
      },
    rollupOptions: { external: ["vue"] }
  },
  plugins: [Vue()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) }
  }
}));
