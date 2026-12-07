import { defineConfig } from "vite";
import { plantsPreviewPlugin } from "./tools/plantsPreviewPlugin.mjs";

export default defineConfig(({ command }) => ({
  plugins: [plantsPreviewPlugin({
    enabled: command === "serve" && process.env.PLANTS_LOCAL_PREVIEW === "1",
    root: process.env.PLANTS_PREVIEW_ROOT,
  })],
}));
