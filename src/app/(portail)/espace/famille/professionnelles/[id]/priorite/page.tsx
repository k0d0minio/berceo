import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { SubscriptionRequired } from "@/components/abonnements/subscription-required";
import { FormMessage } from "@/components/auth/field";
import { LuneIcon } from "@/components/berceo-icons";
import { RequestCard } from "@/components/demandes/request-card";
import { SpaceHeading } from "@/components/shell/space-shell";
import { Button } from "@/components/ui/button";
import { CardField } from "@/components/ui/card-field";
import { EmptyState } from "@/components/ui/empty-state";
import { demandes } from "@/content/demandes";
import { abonnements } from "@/content/abonnements";
import { fill, words } from "@/content/locale";
import { reservations } from "@/content/reservations";
import { familyMayNow } from "@/lib/abonnements/subscriptions";
import { requireAccess } from "@/lib/auth/guard";
import { withQuery } from "@/lib/auth/routing";
import { NEW_REQUEST_PATH, NEW_URGENT_REQUEST_PATH } from "@/lib/demandes/paths";
import { priorityCandidates } from "@/lib/demandes/requests";
import { profileReturningTo } from "@/lib/famille/paths";
import { familyCommune } from "@/lib/famille/profile";
import { priorityPath, professionalProfilePath } from "@/lib/reservations/paths";
import { publicProfile } from "@/lib/reservations/profiles";

import { sendInPriorityAction } from "../../../demandes/actions";
import { KeepWords } from "@/components/ui/keep-words";
import { familyTab } from "@/lib/famille/tab-title";

const requis = words(abonnements).requis.actions;
const r = words(reservations);
const d = words(demandes);

export const metadata: Metadata = {
  title: familyTab(r.meta.priorite),
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/*
 * « Lui envoyer ma demande en priorité » (the guide, D-71): the guide's
 * message, then either one of her open requests never sent to anyone, or a new
 * request, normal or urgent, published for this professional. Nobody else waits:
 * the request stays on every serving professional's list. Without a commune in
 * her profile she is sent to complete it first, as the form does. Without a
 * subscription the invitation line takes the page's place (abonnements-acces).
 * Her requests are the deck's request cards on a sage zone, each with one
 * filled sage button (slide 25; JAM-327).
 */
export default async function PrioritePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ envoyee?: string; erreur?: string }>;
}) {
  const { id } = await params;
  const notice = await searchParams;
  const user = await requireAccess(withQuery(priorityPath(id), notice));
  const profile = await publicProfile(id);
  if (!profile) notFound();
  if (!(await familyMayNow(user.id, "priorite", new Date()))) {
    return (
      <>
        <SpaceHeading user={user} title={r.meta.priorite} />
        <SubscriptionRequired
          action={
            <>
              {requis.prioriteA}{" "}
              <Link href={professionalProfilePath(profile.id)} className="font-semibold text-texte underline underline-offset-4">
                {profile.firstName}
              </Link>
            </>
          }
        />
      </>
    );
  }
  if (!(await familyCommune(user.id))) redirect(profileReturningTo({ pour: profile.id }));

  const candidates = await priorityCandidates(user.id, profile.id);
  const pour = `pour=${profile.id}`;

  return (
    <>
      <SpaceHeading user={user} title={r.meta.priorite} />
      {notice.envoyee === "1" ? (
        <FormMessage>{fill(r.priorite.envoyee, { prenom: profile.firstName })}</FormMessage>
      ) : null}
      {notice.erreur ? <FormMessage>{r.priorite.erreur}</FormMessage> : null}
      <p className="max-w-2xl text-intro text-texte">{fill(r.priorite.message, { prenom: profile.firstName })}</p>

      <section className="flex max-w-4xl flex-col gap-4">
        <h2 className="font-display text-h2 text-texte"><KeepWords text={r.priorite.choisir} /></h2>
        {candidates.length === 0 ? (
          <EmptyState icon={LuneIcon} text={r.priorite.aucune} />
        ) : (
          <CardField>
            <ul className="grid gap-6 md:grid-cols-2">
              {candidates.map((request) => (
                <li key={request.id}>
                  <RequestCard
                    request={request}
                    footer={
                      <form action={sendInPriorityAction.bind(null, profile.id, request.id)}>
                        <Button type="submit" variant="sauge">
                          {r.priorite.envoyer}
                        </Button>
                      </form>
                    }
                  />
                </li>
              ))}
            </ul>
          </CardField>
        )}
      </section>

      <section className="flex max-w-4xl flex-col gap-4">
        <h2 className="font-display text-h2 text-texte"><KeepWords text={r.priorite.nouvelle} /></h2>
        <div className="flex flex-wrap gap-3">
          <Button asChild>
            <Link href={`${NEW_REQUEST_PATH}?${pour}`}>{d.boutons.publier}</Link>
          </Button>
          <Button asChild variant="raye">
            <Link href={`${NEW_URGENT_REQUEST_PATH}&${pour}`}>{d.boutons.publierUrgente}</Link>
          </Button>
        </div>
      </section>

      <div className="flex flex-wrap gap-3">
        <Button asChild variant="raye">
          <Link href={professionalProfilePath(profile.id)}>{r.famille.voirProfil}</Link>
        </Button>
      </div>
    </>
  );
}
