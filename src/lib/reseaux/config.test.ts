import { readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"

import { describe, expect, it } from "vitest"

import { SOCIAL_ACCOUNTS, socialLinks } from "./config"

/**
 * Spec (JAM-643): the footer shows an icon for each Berceo network with an
 * address, as a link that opens in a new tab. An empty address shows nothing.
 * No address is invented: they stay empty until Berceo gives them (Q2).
 */
const here = fileURLToPath(new URL("./", import.meta.url))
const footer = readFileSync(`${here}../../components/shell/public-footer.tsx`, "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .replace(/^\s*\/\/.*$/gm, "")

describe("the social links", () => {
  it("are Instagram then Facebook (Q1)", () => {
    expect(Object.keys(SOCIAL_ACCOUNTS)).toEqual(["instagram", "facebook"])
  })

  it("lead to Berceo's Instagram and Facebook (JAM-710)", () => {
    expect(socialLinks()).toEqual([
      { network: "instagram", href: "https://www.instagram.com/berceo.be" },
      { network: "facebook", href: "https://www.facebook.com/share/1YU3zGArKq/" },
    ])
  })

  it("show a network only where its address is set", () => {
    expect(
      socialLinks({ instagram: "https://www.instagram.com/berceo", facebook: "" }),
    ).toEqual([{ network: "instagram", href: "https://www.instagram.com/berceo" }])
  })

  it("keep the order and drop an address that is not https", () => {
    expect(
      socialLinks({ instagram: " https://i.example/b ", facebook: "http://f.example/b" }),
    ).toEqual([{ network: "instagram", href: "https://i.example/b" }])
    expect(
      socialLinks({ instagram: "https://i.example/b", facebook: "https://f.example/b" }).map(
        (link) => link.network,
      ),
    ).toEqual(["instagram", "facebook"])
  })
})

describe("the footer's row of icons", () => {
  it("exists only when a link exists", () => {
    expect(footer).toMatch(/social\.length > 0 &&/)
  })

  it("opens each account in a new tab, with a French name", () => {
    expect(footer).toContain('target="_blank"')
    expect(footer).toContain('rel="noopener noreferrer"')
    expect(footer).toContain("aria-label={t.footer.social[link.network]}")
  })
})
