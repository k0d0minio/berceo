import type { MetadataRoute } from "next";

import { common } from "@/content/common";
import { words } from "@/content/locale";
import { themeColorJour } from "./theme-color";

/*
 * The web manifest, so a family can install Berceo on a home screen. Next
 * serves it at /manifest.webmanifest. No service worker: installing adds an
 * icon, not offline use.
 */
export default function manifest(): MetadataRoute.Manifest {
  const name = words(common).name;
  return {
    name,
    short_name: name,
    start_url: "/",
    display: "standalone",
    background_color: themeColorJour,
    theme_color: themeColorJour,
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
