import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "smwithshippy",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-11-30",
    // Populates process.env with secrets (used by proxy.ts and the scrapbook auth route)
    compatibilityFlags: ["nodejs_compat"],
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      IMAGES: bindings.images(),
      // Values come from .dev.vars locally and Worker secrets in production
      SCRAPBOOK_PASSWORD: { type: "secret" },
      COOKIE_SECRET: { type: "secret" },
    },
  }),
});
