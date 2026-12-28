import type { Metadata } from "next";
import Link from "next/link";

import { FormMessage } from "@/components/auth/field";
import { LuneIcon } from "@/components/berceo-icons";
import { CancelRequest } from "@/components/demandes/cancel-request";
import { RequestCard } from "@/components/demandes/request-card";
import { SeriesCard } from "@/components/demandes/series-card";
import { SpaceHeading } from "@/components/shell/space-shell";
import { Button } from "@/components/ui/button";
import { CardField } from "@/components/ui/card-field";
import { EmptyState } from "@/components/ui/empty-state";
import { KeepWords } from "@/components/ui/keep-words";
import { abonnements } from "@/content/abonnements";
import { comptes } from "@/content/comptes";
import { demandes } from "@/content/demandes";
import { fill, words } from "@/content/locale";
import { familyNightPass, liveSubscription } from "@/lib/abonnements/subscriptions";
import { requireAccess } from "@/lib/auth/guard";
import { withQuery } from "@/lib/auth/routing";
import {
  FAMILY_REQUESTS_PATH,
  NEW_REQUEST_PATH,
  NEW_URGENT_REQUEST_PATH,
  familyRequestPath,
} from "@/lib/demandes/paths";
import { familyRequests, type ListedRequest } from "@/lib/demandes/requests";
import { displayStatus, hasNightStarted, isChangeable } from "@/lib/demandes/rules";
import { groupForList } from "@/lib/demandes/series";
import { pendingCounts } from "@/lib/reservations/answers";
import { answersCount } from "@/lib/reservations/format";

import { cancelSeriesAction } from "./actions";
import { familyTab } from "@/lib/famille/tab-title";

const t = words(demandes);
const c = words(comptes);
const a = words(abonnements);

export const metadata: Metadata = {
  title: familyTab(t.meta.liste),
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

type Notice = { publiees?: string; annulees?: string; erreur?: string };

function message(notice: Notice): string | null {
  if (notice.publiees && /^\d+$/.test(notice.publiees)) return fill(t.confirmations.publiees, { n: notice.publiees });
  if (notice.annulees) return t.confirmations.annulees;
  if (notice.erreur === "nonModifiable") return t.erreurs.nonModifiable;
  if (notice.erreur) return c.erreurs.generique;
  return null;
}

/*
 * « Mes demandes »: the ones she can still change first, by night, then the
 * booked, cancelled and past ones. An open request shows how many answers wait
 * on it (« 2 réponses »). Regular nights (demande-nuits-regulieres) read as one
 * card in the place of their first night, with each night's state, and
 * « Annuler toutes les nuits » while one of them is open. The cards sit on a
 * sage zone, and an empty list is the taupe empty state (JAM-327).
 */
export default async function MesDemandesPage({ searchParams }: { searchParams: Promise<Notice> }) {
  const query = await searchParams;
  const user = await requireAccess(withQuery(FAMILY_REQUESTS_PATH, query));
  const now = new Date();
  const [requests, counts, live] = await Promise.all([
    familyRequests(user.id, now),
    pendingCounts(user.id),
    liveSubscription(user.id),
  ]);
  // As on Mon espace: without a running plan or an open pass, « Publier » asks for a paid plan.
  const running = live && (live.status === "active" || live.status === "impayee");
  const needsPlan = !running && !(await familyNightPass(user.id, now));
  const notice = message(query);
  const entries = groupForList(requests);
  // A series is coming while one of its nights has not started; the list is ordered so it stands among them.
  const isComing = (entry: (typeof entries)[number]) =>
    (entry.kind === "nuit" ? [entry.request] : entry.requests).some(
      (request) => !hasNightStarted(request.nightDate, request.startTime, now),
    );
  const sections = [
    { title: t.famille.aVenir, entries: entries.filter(isComing) },
    { title: t.famille.passees, entries: entries.filter((entry) => !isComing(entry)) },
  ].filter((section) => section.entries.length > 0);

  function noteOf(request: ListedRequest): string | undefined {
    return isChangeable(request, now) && counts.get(request.id) ? answersCount(counts.get(request.id) ?? 0) : undefined;
  }

  return (
    <>
      <SpaceHeading user={user} title={t.famille.titre} />
      {notice ? <FormMessage>{notice}</FormMessage> : null}
      <p className="max-w-2xl text-intro text-texte">{t.famille.intro}</p>
      <div className="flex flex-wrap gap-3">
        {requests.length > 0 ? (
          <div className="flex flex-col items-start gap-1">
            <Button asChild>
              <Link href={NEW_REQUEST_PATH}>{t.boutons.publier}</Link>
            </Button>
            {needsPlan ? <span className="text-corps text-texte">{a.requis.mention}</span> : null}
          </div>
        ) : null}
        <div className="flex flex-col items-start gap-1">
          <Button asChild variant="raye">
            <Link href={NEW_URGENT_REQUEST_PATH}>{t.boutons.publierUrgente}</Link>
          </Button>
          {needsPlan ? <span className="text-corps text-texte">{a.requis.mention}</span> : null}
        </div>
      </div>
      {requests.length === 0 ? (
        <EmptyState icon={LuneIcon} text={t.famille.vide}>
          <Button asChild variant="taupe">
            <Link href={NEW_REQUEST_PATH}>{t.boutons.publier}</Link>
          </Button>
        </EmptyState>
      ) : (
        <div className="flex flex-col gap-8">
          {sections.map((section) => (
            <section key={section.title} className="flex flex-col gap-4">
              <h2 className="font-display text-h2 text-texte">
                <KeepWords text={section.title} />
              </h2>
              <CardField className={section.entries.length > 1 ? "max-w-4xl" : "max-w-2xl"}>
                <ul className={section.entries.length > 1 ? "grid gap-6 md:grid-cols-2" : "grid gap-6"}>
                  {section.entries.map((entry) =>
                    entry.kind === "nuit" ? (
                      <li key={entry.request.id}>
                        <RequestCard
                          request={entry.request}
                          status={displayStatus(entry.request, now)}
                          href={familyRequestPath(entry.request.id)}
                          titledByNight
                          note={noteOf(entry.request)}
                        />
                      </li>
                    ) : (
                      <li key={entry.seriesId}>
                        <SeriesCard
                          nights={entry.requests.map((request) => ({
                            request,
                            status: displayStatus(request, now),
                            href: familyRequestPath(request.id),
                            note: noteOf(request),
                          }))}
                          footer={
                            entry.requests.some((request) => isChangeable(request, now)) ? (
                              <CancelRequest serie onCancel={cancelSeriesAction.bind(null, entry.seriesId)} />
                            ) : undefined
                          }
                        />
                      </li>
                    ),
                  )}
                </ul>
              </CardField>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
