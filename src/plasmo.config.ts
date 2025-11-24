import { defineConfig } from "plasmo";

const iconPath = new URL("./assets/icon.png", import.meta.url).href;

const iconSet = {
  "16": iconPath,
  "32": iconPath,
  "48": iconPath,
  "64": iconPath,
  "128": iconPath
};

export default defineConfig({
  build: {
    sourceMap: false,
  },
  manifest: (manifest) => ({
    ...manifest,
    icons: iconSet,
    action: {
      ...manifest.action,
      default_icon: iconSet
    }
  })
});
