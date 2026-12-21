import type { Metadata } from "next";
import Link from "next/link";

import { SpaceHeading } from "@/components/shell/space-shell";
import { listHref } from "@/components/admin/list-controls";
import { admin } from "@/content/admin";
import { comptes } from "@/content/comptes";
import { words } from "@/content/locale";
import { ADMIN_SUBSCRIPTIONS_PATH } from "@/lib/abonnements/paths";
import { ACTIVE_FILTER } from "@/lib/abonnements/rules";
import { activeSubscriptionCount } from "@/lib/abonnements/subscriptions";
import { recentAccounts, recentPaymentCount } from "@/lib/admin/accounts";
import { bookingCount, reportCount, requestCount } from "@/lib/admin/lists";
import {
  ADMIN_BOOKINGS_PATH,
  ADMIN_FILES_PATH,
  ADMIN_REPORTS_PATH,
  ADMIN_REQUESTS_PATH,
  ADMIN_USERS_PATH,
  adminUserPath,
} from "@/lib/admin/paths";
import { loadQueue } from "@/lib/admin/review";
import { ADMIN_PAYMENTS_PATH } from "@/lib/paiements/paths";
import { requireAccess } from "@/lib/auth/guard";
import { SPACES } from "@/lib/auth/routing";

const a = words(admin);

const date = new Intl.DateTimeFormat("fr-BE", { dateStyle: "short", timeZone: "Europe/Brussels" });

export async function generateMetadata(): Promise<Metadata> {
  await requireAccess(SPACES.admin);
  return {
    title: words(comptes).espaces.admin.title,
    robots: { index: false, follow: false },
  };
}

export const dynamic = "force-dynamic";

/*
 * « Vue d'ensemble » (the guide, « Le backoffice »; back-office-admin, D-133):
 * three blocks, each a number and a link to the full list, the recent
 * payments (JAM-945), the active subscriptions (abonnements-back-office), and
 * the five newest accounts. Each number is
 * counted by the same condition its list filters on, so the two never
 * disagree. Anyone but an admin, signed in or not, gets a 404 (D-33).
 */
export default async function AdminPage() {
  const user = await requireAccess(SPACES.admin);
  const now = new Date();

  const [queue, requests, bookings, reports, payments, subscriptions, accounts] = await Promise.all([
    loadQueue(),
    requestCount("ouverte"),
    bookingCount("en-cours"),
    reportCount(),
    recentPaymentCount(now),
    activeSubscriptionCount(now),
    recentAccounts(),
  ]);

  const blocks = [
    { key: "dossiers", title: a.vueEnsemble.blocs.dossiers, precision: a.vueEnsemble.precisions.dossiers, n: queue.length, href: ADMIN_FILES_PATH },
    { key: "demandes", title: a.vueEnsemble.demandesOuvertes, precision: null, n: requests, href: listHref(ADMIN_REQUESTS_PATH, { etat: "ouverte" }) },
    { key: "reservations", title: a.vueEnsemble.blocs.reservations, precision: a.vueEnsemble.precisions.reservations, n: bookings, href: listHref(ADMIN_BOOKINGS_PATH, { etat: "en-cours" }) },
    { key: "signalements", title: a.vueEnsemble.blocs.signalements, precision: a.vueEnsemble.precisions.signalements, n: reports, href: ADMIN_REPORTS_PATH },
    { key: "paiements", title: a.vueEnsemble.blocs.paiements, precision: a.vueEnsemble.precisions.paiements, n: payments, href: ADMIN_PAYMENTS_PATH },
    { key: "abonnements", title: a.vueEnsemble.blocs.abonnements, precision: a.vueEnsemble.precisions.abonnements, n: subscriptions, href: listHref(ADMIN_SUBSCRIPTIONS_PATH, { statut: ACTIVE_FILTER }) },
  ];

  return (
    <>
      <SpaceHeading user={user} title={a.vueEnsemble.titre} />
      <ul className="grid gap-6 sm:grid-cols-2">
        {blocks.map((block) => (
          <li
            key={block.key}
            className="flex flex-col gap-3 rounded-carte bg-blanc p-6 md:p-8"
          >
            <h2 className="text-h3 font-bold text-texte">{block.title}</h2>
            <p className="font-display text-h1 text-texte">{block.n}</p>
            {block.precision ? <p className="text-corps text-texte">{block.precision}</p> : null}
            <Link
              href={block.href}
              className="self-start text-corps font-semibold text-texte underline underline-offset-4"
            >
              {a.vueEnsemble.voir}
              <span className="sr-only">{` : ${block.title}`}</span>
            </Link>
          </li>
        ))}
        <li className="flex flex-col gap-3 rounded-carte bg-blanc p-6 md:p-8">
          <h2 className="text-h3 font-bold text-texte">{a.vueEnsemble.blocs.comptes}</h2>
          <p className="text-corps text-texte">{a.vueEnsemble.precisions.comptes}</p>
          <ul className="flex flex-col gap-2">
            {accounts.map((account) => (
              <li key={account.id} className="flex flex-wrap items-baseline gap-x-3 text-corps text-texte">
                <Link href={adminUserPath(account.id)} className="font-semibold underline underline-offset-4">
                  {`${account.firstName} ${account.lastName}`.trim()}
                </Link>
                <span>{account.role === "admin" ? a.utilisateurs.roles.admin : a.vueEnsemble.types[account.role]}</span>
                <span>{date.format(account.createdAt)}</span>
              </li>
            ))}
          </ul>
          <Link
            href={ADMIN_USERS_PATH}
            className="self-start text-corps font-semibold text-texte underline underline-offset-4"
          >
            {a.vueEnsemble.voir}
            <span className="sr-only">{` : ${a.vueEnsemble.blocs.comptes}`}</span>
          </Link>
        </li>
      </ul>
    </>
  );
}
