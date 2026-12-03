/*
 * Berceo's social networks in the public footer (JAM-643). Jamie's answers,
 * 2026-12-03: Instagram and Facebook only (Q1), and the addresses stay empty
 * until Berceo gives them (Q2). Never invent an address: a blank is the
 * correct state until Berceo publishes its accounts. An empty address hides
 * its icon. With every address empty, the footer has no row of icons.
 *
 * Waiting on content: put the address of each official account here, as a
 * full `https://` URL.
 */

export type SocialNetwork = "instagram" | "facebook"

/** The address of each official account, in the footer's order. */
export const SOCIAL_ACCOUNTS: Readonly<Record<SocialNetwork, string>> = {
  instagram: "",
  facebook: "",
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
