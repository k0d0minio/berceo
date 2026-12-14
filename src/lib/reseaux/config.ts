/*
 * Berceo's social networks in the public footer (JAM-643). Jamie's answers,
 * 2026-12-03: Instagram and Facebook only (Q1), and never invent an address
 * (Q2). An empty address hides its icon.
 *
 * JAM-710: the addresses Alix sent. The Facebook address is the share link
 * Alix sent; replace it with the page address when she sends it.
 */

export type SocialNetwork = "instagram" | "facebook"

/** The address of each official account, in the footer's order. */
export const SOCIAL_ACCOUNTS: Readonly<Record<SocialNetwork, string>> = {
  instagram: "https://www.instagram.com/berceo.be",
  facebook: "https://www.facebook.com/share/1YU3zGArKq/",
}

export type SocialLink = { network: SocialNetwork; href: string }

/** The links the footer shows: each network with an https address, in order. */
export function socialLinks(
  accounts: Readonly<Record<SocialNetwork, string>> = SOCIAL_ACCOUNTS,
): SocialLink[] {
  return (Object.keys(accounts) as SocialNetwork[]).flatMap((network) => {
    const href = accounts[network].trim()
    return href.startsWith("https://") ? [{ network, href }] : []
  })
}
