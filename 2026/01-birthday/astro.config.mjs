import { defineConfig } from "astro/config";

export default defineConfig({
  // Optional: your final URL. Without it, the share image link is relative.
  site: process.env.SITE || undefined,
  base: process.env.BASE || "/",
  build: { inlineStylesheets: "always", assets: "assets" },
  compressHTML: true,
});
