import * as React from "react"

import { signOut } from "@/app/(auth)/actions"
import { PortalShell } from "@/components/shell/portal-shell"
import { DeclarationsConfirmed } from "@/components/shell/declarations-confirmed"
import { SignOutDialog } from "@/components/shell/sign-out-dialog"
import { common } from "@/content/common"
import { comptes } from "@/content/comptes"
import { favoris } from "@/content/favoris"
import { fill, words } from "@/content/locale"
import { messagerie } from "@/content/messagerie"
import { recherche } from "@/content/recherche"
import type { User } from "@/db"
import { homeFor } from "@/lib/auth/routing"
import { FAMILY_REQUESTS_PATH, PROFESSIONAL_REQUESTS_PATH } from "@/lib/demandes/paths"
import { AVAILABILITY_PATH } from "@/lib/disponibilites/paths"
import { PROFILE_PATH } from "@/lib/famille/paths"
import { spaceFooterLinks } from "@/lib/legal/footer-links"
import { legalPath } from "@/lib/legal/paths"
import { contactEnabled } from "@/lib/contact/config"
import { unreadCount } from "@/lib/messagerie/conversations"
import { unreadLabel } from "@/lib/messagerie/format"
import { NEW_DECLARATIONS_PATH } from "@/lib/professionnelle/paths"
import { SEARCH_PATH } from "@/lib/recherche/slugs"
import { FAMILY_MESSAGES_PATH, PROFESSIONAL_MESSAGES_PATH } from "@/lib/messagerie/paths"
import { FAMILY_BOOKINGS_PATH, FAMILY_PROFESSIONALS_PATH, PROFESSIONAL_BOOKINGS_PATH } from "@/lib/reservations/paths"
import { KeepWords } from "@/components/ui/keep-words"

/*
 * A signed-in space: the portal shell with the role's home and the role's own
 * entries (a parent's search, « Mes professionnelles », requests, bookings
 * and profile, a professional's requests, gardes and availability), the
 * sign-out dialog wired to the session, and the greeting by first name. Each feature stub adds its own
 * navigation entries. « Messages » carries the number of conversations
 * holding an unread message, read on each page load (D-91). The footer links
 * to the general conditions and the privacy policy (round 2, JAM-301), read
 * inside the space so the signed-in shell stays (JAM-582). A family and a
 * professional get the sage footer band with the FAQ and Contact too (JAM-811);
 * the founders' back office keeps the two-link line.
 */
/** The page's greeting and heading: the title under the greeting, or the greeting alone as the heading. */
function SpaceHeading({ user, title }: { user: User; title?: string }) {
  const greeting = fill(words(comptes).espaces.salutation, { prenom: user.firstName })
  return (
    <>
      {title ? <p className="text-intro text-texte">{greeting}</p> : null}
      <h1 className="font-display text-h1 text-texte"><KeepWords text={title ?? greeting} /></h1>
    </>
  )
}

async function SpaceShell({
  user,
  title,
  bare = false,
  children,
}: {
  user: User
  /** The page's heading; the greeting when omitted. */
  title?: string
  /** The frame only: each page draws its own heading with `SpaceHeading` (the family space's layout). */
  bare?: boolean
  children?: React.ReactNode
}) {
  const t = words(comptes).espaces
  const home = homeFor(user.role)
  const m = words(messagerie).nav
  const side = user.role === "parent" ? "famille" : user.role === "professionnel" ? "professionnelle" : null
  const unread = side ? await unreadCount(user.id, side) : 0
  const badge = { count: unread, label: unreadLabel(unread) }
  const pages = words(common).pages
  // A professional on the declarations page: the rest of her space opens once she has confirmed.
  const locked = user.role === "professionnel" ? { unavailableOn: NEW_DECLARATIONS_PATH } : {}

  return (
    <PortalShell
      nav={[
        { label: t.navAccueil, href: home, ...locked },
        ...(user.role === "parent"
          ? [
              { label: words(recherche).nav, href: SEARCH_PATH },
              { label: words(favoris).nav, href: FAMILY_PROFESSIONALS_PATH },
              { label: t.navDemandesFamille, href: FAMILY_REQUESTS_PATH },
              { label: t.navReservations, href: FAMILY_BOOKINGS_PATH },
              { label: m.libelle, href: FAMILY_MESSAGES_PATH, badge },
              { label: t.navProfil, href: PROFILE_PATH },
            ]
          : []),
        ...(user.role === "professionnel"
          ? [
              { label: t.navDemandesProfessionnelle, href: PROFESSIONAL_REQUESTS_PATH, ...locked },
              { label: t.navGardes, href: PROFESSIONAL_BOOKINGS_PATH, ...locked },
              { label: m.libelle, href: PROFESSIONAL_MESSAGES_PATH, badge, ...locked },
              { label: t.navDisponibilites, href: AVAILABILITY_PATH, ...locked },
            ]
          : []),
      ]}
      home={home}
      menu={user.role === "parent" ? "always" : "xl"}
      actions={<SignOutDialog onSignOut={signOut} variant="sauge" />}
      pageActions={<SignOutDialog onSignOut={signOut} />}
      footer={
        user.role === "parent" || user.role === "professionnel"
          ? spaceFooterLinks(user.role, contactEnabled())
          : undefined
      }
      legal={[
        { label: pages.conditionsGenerales.label, href: legalPath(user.role, "conditionsGenerales") },
        { label: pages.confidentialite.label, href: legalPath(user.role, "confidentialite") },
      ]}
    >
      <div className="flex flex-col gap-6">
        {user.role === "professionnel" ? <DeclarationsConfirmed /> : null}
        {bare ? null : <SpaceHeading user={user} title={title} />}
        {children}
      </div>
    </PortalShell>
  )
}

export { SpaceHeading, SpaceShell }
