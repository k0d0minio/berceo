import type { Metadata } from "next";
import Link from "next/link";

import { OwnNote } from "@/components/avis/stars";
import { SpaceHeading } from "@/components/shell/space-shell";
import { Button } from "@/components/ui/button";
import { avis } from "@/content/avis";
import { abonnements } from "@/content/abonnements";
import { comptes } from "@/content/comptes";
import { consultationSommeil } from "@/content/consultation-sommeil";
import { demandes } from "@/content/demandes";
import { famille } from "@/content/famille";
import { fill, words } from "@/content/locale";
import { planWords, renewalDate } from "@/lib/abonnements/format";
import { SUBSCRIPTION_PATH } from "@/lib/abonnements/paths";
import { NIGHT_PASS_CHOICE, planToFinish, signupChoiceOf, subscriptionState } from "@/lib/abonnements/rules";
import { familyNightPass, hasCompletedCheckout, liveSubscription } from "@/lib/abonnements/subscriptions";
import { requireAccess } from "@/lib/auth/guard";
import { SPACES } from "@/lib/auth/routing";
import { scheduleWelcomeIfDue } from "@/lib/auth/welcome";
import { familyRatingPath } from "@/lib/avis/paths";
import { noteOfUser, ratingsGiven } from "@/lib/avis/ratings";
import { canRate } from "@/lib/avis/rules";
import { sleepConsultationEnabled } from "@/lib/consultation-sommeil/config";
import { formatDate } from "@/lib/demandes/format";
import { familyRequests } from "@/lib/demandes/requests";
import { familyRequestPath, NEW_REQUEST_PATH, NEW_URGENT_REQUEST_PATH } from "@/lib/demandes/paths";
import { FAMILY_CHARTER_PATH, FAMILY_SLEEP_CONSULTATION_PATH, PROFILE_PATH } from "@/lib/famille/paths";
import { familyCommune } from "@/lib/famille/profile";
import { familyAnswers, pendingCounts } from "@/lib/reservations/answers";
import { familyBookings } from "@/lib/reservations/bookings";
import { siteOrigin } from "@/lib/site-origin";

import { startNightPassAction, startSubscriptionAction } from "./abonnement/actions";
import { familyTab } from "@/lib/famille/tab-title";

const t = words(comptes);
const f = words(famille).accueil;
const d = words(demandes);
const a = words(abonnements);

export const metadata: Metadata = {
  title: familyTab(t.meta.espace),
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

// One step of « Avant votre première demande »: a check mark and « Fait », or « À faire ».
function StepMark({ done }: { done: boolean }) {
  return done ? (
    <span className="font-normal">
      <span aria-hidden>✓ </span>
      {a.avant.fait}
    </span>
  ) : (
    <span className="font-normal">{a.avant.aFaire}</span>
  );
}

/*
 * The parent's space. Until her commune is saved it asks her to complete her
 * profile. The two ways to publish (D-60), the search, « Mes professionnelles »
 * (favoris-liste) and her requests are one tap away.
 * Her own note and gardes count close the page, once she has had a garde (avis-etoiles, D-121). « Votre
 * abonnement » shows her plan and its renewal date, or leads to the four plans
 * (abonnements-catalogue-stripe); a cancelled one shows its end date and a
 * failed renewal one line of warning (abonnements-espace-echec-paiement). A family who left the Checkout of the plan
 * she picked at sign-up gets one call to finish it instead
 * (abonnements-inscription-famille). An outlined button opens the charter the
 * professionals accept (charte-cote-parents). A link leads to the public
 * page of the sleep consultation, where the environment has the address of
 * the founders' calendar (JAM-305). A welcome
 * e-mail that failed to send is tried again after the page (D-165). The
 * blocks are white cards: the page behind them is pearl (JAM-327).
 */
export default async function EspaceFamillePage() {
  const user = await requireAccess(SPACES.parent);
  scheduleWelcomeIfDue(user, await siteOrigin());
  const now = new Date();
  const [commune, note, live, completed, waiting, requests, bookings] = await Promise.all([
    familyCommune(user.id),
    noteOfUser(user.id),
    liveSubscription(user.id),
    hasCompletedCheckout(user.id),
    pendingCounts(user.id),
    familyRequests(user.id, now),
    familyBookings(user.id),
  ]);
  // One block per request with a waiting response, naming the professional who answered last.
  const responses = (
    await Promise.all(
      requests
        .filter((request) => waiting.has(request.id))
        .map(async (request) => {
          const answers = await familyAnswers(user.id, request.id);
          const last = answers.reduce<(typeof answers)[number] | null>(
            (latest, answer) => (!latest || answer.answeredAt > latest.answeredAt ? answer : latest),
            null,
          );
          return last ? { request, firstName: last.firstName } : null;
        }),
    )
  ).filter((response) => response !== null);
  // One block per garde she may still rate (14 days, D-117), as « Mes réservations » decides.
  const given = await ratingsGiven("famille", bookings.map((b) => b.id));
  const toRate = bookings.filter((b) =>
    canRate({ ...b.request, status: b.garde.status }, given.has(b.id), now),
  );
  const running = live && (live.status === "active" || live.status === "impayee") ? live : null;
  const state = running ? subscriptionState(running, now) : null;
  const toFinish = planToFinish(signupChoiceOf(user), completed);
  // An open one-night pass (JAM-304) takes the place of the call to choose a plan.
  const pass = running ? null : await familyNightPass(user.id, now);
  // Without a running plan or an open pass, « Publier » asks for a paid plan (JAM-871).
  const needsPlan = !running && !pass;

  return (
    <>
      <SpaceHeading user={user} />
      {responses.map(({ request, firstName }) => (
        <section
          key={request.id}
          className="flex max-w-2xl flex-col items-start gap-3 rounded-carte bg-blanc px-6 py-6 md:px-8"
        >
          <p className="text-corps text-texte">
            {fill(f.reponse, { prenom: firstName, date: formatDate(request.nightDate) })}
          </p>
          <Link
            href={familyRequestPath(request.id)}
            className="w-fit rounded-md text-corps font-semibold text-texte underline underline-offset-4"
          >
            {f.voirReponse}
          </Link>
        </section>
      ))}
      {toRate.map((booking) => (
        <section
          key={booking.id}
          className="flex max-w-2xl flex-col items-start gap-3 rounded-carte bg-blanc px-6 py-6 md:px-8"
        >
          <p className="text-corps text-texte">
            {fill(words(avis).demande, {
              date: formatDate(booking.request.nightDate),
              prenom: booking.professional.firstName,
            })}
          </p>
          <Link
            href={familyRatingPath(booking.id)}
            className="w-fit rounded-md text-corps font-semibold text-texte underline underline-offset-4"
          >
            {words(avis).lien}
          </Link>
        </section>
      ))}
      {needsPlan || !commune ? (
        <section className="flex max-w-2xl flex-col items-start gap-4 rounded-carte bg-blanc px-6 py-6 md:px-8">
          <h2 className="text-h3 font-bold text-texte">{a.avant.titre}</h2>
          <ol className="flex w-full flex-col gap-5">
            <li className="flex flex-col items-start gap-3">
              <p className="text-corps font-semibold text-texte">
                1. {a.avant.formule} <StepMark done={!needsPlan} />
              </p>
              {needsPlan ? (
                toFinish === NIGHT_PASS_CHOICE ? (
                  <>
                    <p className="text-corps text-texte">{fill(a.accueil.finaliserNuitTexte, { plan: a.uneNuit.name })}</p>
                    <form action={startNightPassAction}>
                      <Button type="submit" variant="taupe">{a.accueil.finaliserNuit}</Button>
                    </form>
                    <Link
                      href={SUBSCRIPTION_PATH}
                      className="w-fit rounded-md text-corps font-semibold text-texte underline underline-offset-4"
                    >
                      {a.accueil.autreFormule}
                    </Link>
                  </>
                ) : toFinish ? (
                  <>
                    <p className="text-corps text-texte">
                      {fill(a.accueil.finaliserTexte, { plan: planWords(toFinish).name })}
                    </p>
                    <form action={startSubscriptionAction.bind(null, toFinish)}>
                      <Button type="submit" variant="taupe">{a.accueil.finaliser}</Button>
                    </form>
                    <Link
                      href={SUBSCRIPTION_PATH}
                      className="w-fit rounded-md text-corps font-semibold text-texte underline underline-offset-4"
                    >
                      {a.accueil.autreFormule}
                    </Link>
                  </>
                ) : (
                  <>
                    <p className="text-corps text-texte">{a.accueil.choisir}</p>
                    <Button asChild variant="taupe">
                      <Link href={SUBSCRIPTION_PATH}>{a.accueil.voir}</Link>
                    </Button>
                  </>
                )
              ) : null}
            </li>
            <li className="flex flex-col items-start gap-3">
              <p className="text-corps font-semibold text-texte">
                2. {a.avant.commune} <StepMark done={Boolean(commune)} />
              </p>
              {commune ? null : (
                <>
                  <p className="text-corps text-texte">{f.completer.texte}</p>
                  <Button asChild variant="raye">
                    <Link href={PROFILE_PATH}>{f.completer.lien}</Link>
                  </Button>
                </>
              )}
            </li>
          </ol>
        </section>
      ) : (
        <section className="flex max-w-2xl flex-col items-start gap-3 rounded-carte bg-blanc px-6 py-6 md:px-8">
          <h2 className="text-h3 font-bold text-texte">{a.accueil.titre}</h2>
          {running ? (
            <>
              {state === "grace" || state === "suspendue" ? (
                <p role="alert" className="rounded-carte bg-beurre px-4 py-3 text-corps text-texte">
                  {a.accueil.alerte}
                </p>
              ) : null}
              <p className="text-corps text-texte">{fill(a.espace.formule, { plan: planWords(running.plan).name })}</p>
              {state === "resiliee" && running.cancelsAt ? (
                <p className="text-corps text-texte">{fill(a.espace.finLe, { date: renewalDate(running.cancelsAt) })}</p>
              ) : running.currentPeriodEnd ? (
                <p className="text-corps text-texte">
                  {fill(a.espace.renouvellement, { date: renewalDate(running.currentPeriodEnd) })}
                </p>
              ) : null}
              <Link
                href={SUBSCRIPTION_PATH}
                className="w-fit rounded-md text-corps font-semibold text-texte underline underline-offset-4"
              >
                {a.accueil.gerer}
              </Link>
            </>
          ) : pass ? (
            <>
              <p className="text-corps text-texte">{pass.booked ? a.espace.uneNuit.reservee : a.espace.uneNuit.active}</p>
              <Link
                href={SUBSCRIPTION_PATH}
                className="w-fit rounded-md text-corps font-semibold text-texte underline underline-offset-4"
              >
                {a.accueil.gerer}
              </Link>
            </>
          ) : toFinish === NIGHT_PASS_CHOICE ? (
            <>
              <p className="text-corps text-texte">{fill(a.accueil.finaliserNuitTexte, { plan: a.uneNuit.name })}</p>
              <form action={startNightPassAction}>
                <Button type="submit">{a.accueil.finaliserNuit}</Button>
              </form>
              <Link
                href={SUBSCRIPTION_PATH}
                className="w-fit rounded-md text-corps font-semibold text-texte underline underline-offset-4"
              >
                {a.accueil.autreFormule}
              </Link>
            </>
          ) : toFinish ? (
            <>
              <p className="text-corps text-texte">
                {fill(a.accueil.finaliserTexte, { plan: planWords(toFinish).name })}
              </p>
              <form action={startSubscriptionAction.bind(null, toFinish)}>
                <Button type="submit" variant="taupe">{a.accueil.finaliser}</Button>
              </form>
              <Link
                href={SUBSCRIPTION_PATH}
                className="w-fit rounded-md text-corps font-semibold text-texte underline underline-offset-4"
              >
                {a.accueil.autreFormule}
              </Link>
            </>
          ) : (
            <>
              <p className="text-corps text-texte">{a.accueil.choisir}</p>
              <Button asChild variant="taupe">
                <Link href={SUBSCRIPTION_PATH}>{a.accueil.voir}</Link>
              </Button>
            </>
          )}
        </section>
      )}
      <p className="max-w-2xl text-intro text-texte">{d.famille.accueil}</p>
      <div className="flex flex-wrap gap-3">
        <div className="flex flex-col items-start gap-1">
          <Button asChild variant={needsPlan ? "raye" : undefined}>
            <Link href={NEW_REQUEST_PATH}>{d.boutons.publier}</Link>
          </Button>
          {needsPlan ? <span className="text-corps text-texte">{a.requis.mention}</span> : null}
        </div>
        <div className="flex flex-col items-start gap-1">
          <Button asChild variant="raye">
            <Link href={NEW_URGENT_REQUEST_PATH}>{d.boutons.publierUrgente}</Link>
          </Button>
          {needsPlan ? <span className="text-corps text-texte">{a.requis.mention}</span> : null}
        </div>
      </div>
      {sleepConsultationEnabled() ? (
        <Link
          href={FAMILY_SLEEP_CONSULTATION_PATH}
          className="w-fit rounded-md text-corps font-semibold text-texte underline underline-offset-4"
        >
          {words(consultationSommeil).espace.lien}
        </Link>
      ) : null}
      <Link
        href={FAMILY_CHARTER_PATH}
        className="w-fit rounded-md text-corps font-semibold text-texte underline underline-offset-4"
      >
        {f.charte}
      </Link>
      {note.gardes > 0 ? <OwnNote note={note} /> : null}
    </>
  );
}
