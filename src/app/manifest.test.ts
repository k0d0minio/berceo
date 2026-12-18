import { describe, expect, it } from "vitest";

import manifest from "./manifest";
import { themeColorJour } from "./theme-color";

describe("web manifest", () => {
  const m = manifest();

  it("names the app and opens it standalone on /", () => {
    expect(m.name).toBe("Berceo");
    expect(m.short_name).toBe("Berceo");
    expect(m.start_url).toBe("/");
    expect(m.display).toBe("standalone");
  });

  it("uses the day theme colour for background and theme", () => {
    expect(m.background_color).toBe(themeColorJour);
    expect(m.theme_color).toBe(themeColorJour);
  });

  it("lists the 192, 512 and 512 maskable icons", () => {
    expect(m.icons).toEqual([
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ]);
  });
});
