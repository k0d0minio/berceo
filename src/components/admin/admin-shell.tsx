import { AdminNavLink } from "@/components/admin/admin-nav-link"
import { admin } from "@/content/admin"
import { words } from "@/content/locale"
import { ADMIN_PROMO_CODES_PATH, ADMIN_SUBSCRIPTIONS_PATH } from "@/lib/abonnements/paths"
import {
  ADMIN_BOOKINGS_PATH,
  ADMIN_FILES_PATH,
  ADMIN_JOURNAL_PATH,
  ADMIN_OVERVIEW_PATH,
  ADMIN_REPORTS_PATH,
  ADMIN_REQUESTS_PATH,
  ADMIN_SETTINGS_PATH,
  ADMIN_USERS_PATH,
} from "@/lib/admin/paths"
import { ADMIN_COMMUNES_PATH } from "@/lib/admin/communes"
import { ADMIN_RATINGS_PATH } from "@/lib/avis/paths"
import { ADMIN_PAYMENTS_PATH } from "@/lib/paiements/paths"

/** The back-office's entries, in the order the navigation shows them (D-132). */
const SECTIONS = [
  ["vueEnsemble", ADMIN_OVERVIEW_PATH],
  ["dossiers", ADMIN_FILES_PATH],
  ["utilisateurs", ADMIN_USERS_PATH],
  ["demandes", ADMIN_REQUESTS_PATH],
  ["reservations", ADMIN_BOOKINGS_PATH],
  ["signalements", ADMIN_REPORTS_PATH],
  ["paiements", ADMIN_PAYMENTS_PATH],
  ["abonnements", ADMIN_SUBSCRIPTIONS_PATH],
  ["codesPromo", ADMIN_PROMO_CODES_PATH],
  ["avis", ADMIN_RATINGS_PATH],
  ["communes", ADMIN_COMMUNES_PATH],
  ["journal", ADMIN_JOURNAL_PATH],
  ["reglages", ADMIN_SETTINGS_PATH],
] as const

/*
 * The back-office navigation, drawn by the admin's layout above every page
 * (D-132), so it stays on screen while a page loads. On a phone the capsules
 * stay on one line that scrolls sideways, so the page starts in the first
 * screen; from md they wrap and all show. The current one is found from the
 * URL (in `AdminNavLink`), reads as the current page and carries the butter
 * fill. The page is pearl (JAM-327), so a capsule that is not the current one
 * is white.
 */
function AdminNav() {
  const t = words(admin).nav

  return (
    <nav aria-label={t.libelle}>
      <ul className="-mx-1 flex flex-nowrap gap-2 overflow-x-auto px-1 pb-1 md:flex-wrap md:overflow-visible">
        {SECTIONS.map(([section, href]) => (
          <li key={section} className="shrink-0">
            <AdminNavLink
              href={href}
              exact={href === ADMIN_OVERVIEW_PATH}
              className="inline-flex min-h-12 items-center rounded-capsule border border-solid border-sauge bg-blanc px-5 text-corps font-semibold text-taupe transition-colors duration-200 ease-out hover:bg-beurre"
              currentClassName="border-beurre bg-beurre"
            >
              {t[section]}
            </AdminNavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

export { AdminNav }
