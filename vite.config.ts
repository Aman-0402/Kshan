import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";
import { recover } from "./recover";

// Content Security Policy, added to the built page only (the dev server needs inline scripts).
const csp: Plugin = {
  name: "csp",
  apply: "build",
  transformIndexHtml: () => [{
    tag: "meta",
    injectTo: "head-prepend",
    attrs: {
      "http-equiv": "Content-Security-Policy",
      content: `default-src 'self'; connect-src 'self' ${process.env.VITE_GALLERY_BASE ? new URL(process.env.VITE_GALLERY_BASE).origin : ""}; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'self'`,
    },
  }],
};

export default defineConfig(({ command }) => ({
  // GitHub Pages serves the site under /Kshan/.
  base: command === "build" ? "/Kshan/" : "/",
  plugins: [recover(), react(), tailwindcss(), csp],
  // One HTML file per page. All of them load the same script, which picks the page from data-page.
  build: {
    rollupOptions: {
      input: {
      home: fileURLToPath(new URL("./index.html", import.meta.url)),
      packages: fileURLToPath(new URL("./packages/index.html", import.meta.url)),
      about: fileURLToPath(new URL("./about/index.html", import.meta.url)),
      gallery: fileURLToPath(new URL("./gallery/index.html", import.meta.url)),
      contact: fileURLToPath(new URL("./contact/index.html", import.meta.url)),
      client: fileURLToPath(new URL("./client/index.html", import.meta.url)),
      },
    },
  },
  server: { port: 5190 },
}));
