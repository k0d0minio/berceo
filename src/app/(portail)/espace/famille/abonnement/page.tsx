import type { Metadata } from "next";
import Link from "next/link";

import { FormMessage } from "@/components/auth/field";
import { SpaceHeading } from "@/components/shell/space-shell";
import { Button } from "@/components/ui/button";
import { StripedSection } from "@/components/ui/striped-section";
import { abonnements } from "@/content/abonnements";
import { fill, words } from "@/content/locale";
import { monthlyLine, planWords, renewalDate } from "@/lib/abonnements/format";
import { SUBSCRIPTION_PATH, SUBSCRIPTION_RETURN_PATH } from "@/lib/abonnements/paths";
import { NIGHT_PASS_CHOICE, PLANS, planToFinish, signupChoiceOf, subscriptionState } from "@/lib/abonnements/rules";
import { familyNightPass, hasCompletedCheckout, liveSubscription, unpaidInvoiceUrl } from "@/lib/abonnements/subscriptions";
import { requireAccess } from "@/lib/auth/guard";
import { withQuery } from "@/lib/auth/routing";
import { NEW_REQUEST_PATH } from "@/lib/demandes/paths";
import { profileReturningTo } from "@/lib/famille/paths";
import { familyCommune } from "@/lib/famille/profile";
import { isSessionId } from "@/lib/paiements/rules";

import { SubmitButton } from "./submit-button";
import { openPortalAction, startNightPassAction, startSubscriptionAction } from "./actions";
import { familyTab } from "@/lib/famille/tab-title";

const t = words(abonnements);

export const metadata: Metadata = {
  title: familyTab(t.espace.titre),
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

type Notice = { retour?: string; session_id?: string };

const NOTICES = ["active", "enCours", "abandonne", "dejaAbonnee", "erreur", "portail", "nuitActive", "nuitOuverte"] as const;

function noticeKey(retour: string | undefined): (typeof NOTICES)[number] | null {
  return (NOTICES as readonly string[]).includes(retour ?? "") ? (retour as (typeof NOTICES)[number]) : null;
}

/** The mark of the plan the family chose at sign-up. */
function ChosenMark() {
  return <p className="text-legende font-semibold text-texte">{t.espace.votreChoix}</p>;
}

/*
 * « Votre abonnement » (abonnements-catalogue-stripe): a running
 * subscription shows its plan, its price, its renewal or end date and its
 * status, and « Gérer mon abonnement » opens Stripe's customer portal
 * (abonnements-espace-echec-paiement). A failed renewal adds the warning,
 * with Stripe's page for the unpaid invoice while it is open. A first payment
 * still pending says so; otherwise the four plans of the devis, each opening
 * Stripe's Checkout, and the one-night plan (JAM-304), a one-off payment;
 * an open pass says so above the plans. Every Checkout takes a promotion
 * code. The notices come back from Stripe or from a refusal;
 * « Actualiser la page » goes through the return page again with the session.
 * Each block and each plan is a white card on the pearl page (JAM-327).
 */
export default async function AbonnementPage({ searchParams }: { searchParams: Promise<Notice> }) {
  const query = await searchParams;
  const user = await requireAccess(withQuery(SUBSCRIPTION_PATH, query));
  const live = await liveSubscription(user.id);
  const notice = noticeKey(query.retour);
  // Just paid: the next step is the request, through the profile while the commune is missing.
  const nextHref =
    notice === "active" || notice === "nuitActive"
      ? (await familyCommune(user.id))
        ? NEW_REQUEST_PATH
        : profileReturningTo({})
      : null;
  const running = live && (live.status === "active" || live.status === "impayee") ? live : null;
  const pending = live?.status === "en_attente" && live.stripeSubscriptionId !== null;
  const state = running ? subscriptionState(running, new Date()) : null;
  const unpaid = state === "grace" || state === "suspendue";
  const invoiceUrl = unpaid && running?.stripeSubscriptionId ? await unpaidInvoiceUrl(running.stripeSubscriptionId) : null;
  const pass = running || pending ? null : await familyNightPass(user.id, new Date());
  const uneNuit = words(abonnements).uneNuit;
  // The plan the family chose at sign-up and did not pay: marked on its card, whose button finishes it.
  const toFinish =
    running || pending ? null : planToFinish(signupChoiceOf(user), await hasCompletedCheckout(user.id));

  return (
    <>
      <SpaceHeading user={user} title={t.espace.titre} />
      {notice ? (
        <FormMessage>
          {t.retour[notice]}
          {notice === "enCours" && isSessionId(query.session_id) ? (
            <>
              {" "}
              <a
                href={`${SUBSCRIPTION_RETURN_PATH}?session_id=${encodeURIComponent(query.session_id)}`}
                className="font-semibold text-texte underline underline-offset-4"
              >
                {t.retour.actualiser}
              </a>
            </>
          ) : null}
        </FormMessage>
      ) : null}
      {nextHref ? (
        <Button asChild variant="sauge" className="self-start">
          <Link href={nextHref}>{nextHref === NEW_REQUEST_PATH ? t.espace.suite.demande : t.espace.suite.profil}</Link>
        </Button>
      ) : null}

      {running && state ? (
        <>
          {unpaid ? (
            <section role="alert" className="flex max-w-2xl flex-col items-start gap-4 rounded-carte bg-beurre px-6 py-6 md:px-8">
              <p className="text-corps text-texte">
                {state === "grace" && running.graceEndsAt
                  ? fill(t.espace.alerte.grace, { date: renewalDate(running.graceEndsAt) })
                  : t.espace.alerte.suspendue}
              </p>
              {invoiceUrl ? (
                <Button asChild>
                  <a href={invoiceUrl}>{t.espace.alerte.regler}</a>
                </Button>
              ) : null}
            </section>
          ) : null}
          <section className="flex max-w-2xl flex-col items-start gap-3 rounded-carte bg-blanc px-6 py-6 md:px-8">
            <h2 className="text-h3 font-bold text-texte">
              {fill(t.espace.formule, { plan: planWords(running.plan).name })}
            </h2>
            <p className="text-corps text-texte">
              {fill(t.espace.prix, { prix: planWords(running.plan).prix, duree: planWords(running.plan).duree })}
            </p>
            {state === "resiliee" && running.cancelsAt ? (
              <p className="text-corps text-texte">{fill(t.espace.finLe, { date: renewalDate(running.cancelsAt) })}</p>
            ) : running.currentPeriodEnd ? (
              <p className="text-corps text-texte">
                {fill(t.espace.renouvellement, { date: renewalDate(running.currentPeriodEnd) })}
              </p>
            ) : null}
            <p className="text-corps font-semibold text-texte">{t.espace.statut[state]}</p>
            <p className="text-corps text-texte">{t.espace.gererAide}</p>
            <form action={openPortalAction}>
              <SubmitButton>{t.espace.gerer}</SubmitButton>
            </form>
            <p className="text-corps text-texte">{t.espace.factures}</p>
          </section>
        </>
      ) : pending ? (
        <p className="max-w-2xl rounded-carte bg-blanc px-6 py-6 text-corps text-texte md:px-8">
          {t.espace.enAttente}
        </p>
      ) : (
        <>
          {pass ? (
            <section className="flex max-w-2xl flex-col items-start gap-3 rounded-carte bg-blanc px-6 py-6 md:px-8">
              <h2 className="text-h3 font-bold text-texte">{fill(t.espace.formule, { plan: uneNuit.name })}</h2>
              <p className="text-corps text-texte">{pass.booked ? t.espace.uneNuit.reservee : t.espace.uneNuit.active}</p>
            </section>
          ) : null}
          <p className="max-w-2xl text-intro text-texte">{t.espace.intro}</p>
          <p className="max-w-2xl text-corps text-texte">{t.inscription.donne}</p>
          <ul className="grid max-w-4xl gap-6 md:grid-cols-2">
            {pass ? null : (
              <li>
                <article className="flex h-full flex-col gap-3 rounded-carte bg-blanc px-6 py-6 md:px-8">
                  {toFinish === NIGHT_PASS_CHOICE ? <ChosenMark /> : null}
                  <h2 className="text-h3 font-bold text-texte">{uneNuit.name}</h2>
                  <p className="text-corps text-texte">{t.espace.uneNuit.texte}</p>
                  <p className="text-corps font-semibold text-texte">{uneNuit.prix}</p>
                  <form action={startNightPassAction} className="mt-auto">
                    <SubmitButton chosen={toFinish === NIGHT_PASS_CHOICE}>
                      {toFinish === NIGHT_PASS_CHOICE ? t.espace.finaliser : fill(t.espace.choisir, { plan: uneNuit.name })}
                    </SubmitButton>
                  </form>
                </article>
              </li>
            )}
            {PLANS.map((plan) => {
              const { name, duree, prix } = planWords(plan);
              const parMois = monthlyLine(plan);
              return (
                <li key={plan}>
                  <article className="flex h-full flex-col gap-3 rounded-carte bg-blanc px-6 py-6 md:px-8">
                    {toFinish === plan ? <ChosenMark /> : null}
                    <h2 className="text-h3 font-bold text-texte">{name}</h2>
                    <p className="text-corps text-texte">{fill(t.espace.duree, { duree })}</p>
                    <p className="text-corps font-semibold text-texte">{prix}</p>
                    {parMois ? <p className="text-corps text-texte">{parMois}</p> : null}
                    <form action={startSubscriptionAction.bind(null, plan)} className="mt-auto">
                      <SubmitButton chosen={toFinish === plan}>
                        {toFinish === plan ? t.espace.finaliser : fill(t.espace.choisir, { plan: name })}
                      </SubmitButton>
                    </form>
                  </article>
                </li>
              );
            })}
          </ul>
          <StripedSection className="max-w-4xl" innerClassName="max-w-none px-0 md:px-0">
            <p className="max-w-2xl text-corps">{t.espace.codePromo}</p>
          </StripedSection>
          <p className="max-w-2xl text-corps text-texte">{t.espace.paiement}</p>
          <p className="max-w-2xl text-corps text-texte">{t.espace.factures}</p>
        </>
      )}

      <p className="max-w-2xl text-corps text-texte">
        {t.espace.aide.avant}
        <Link href="/faq" className="underline underline-offset-4">
          {t.espace.aide.faq}
        </Link>
        {t.espace.aide.entre}
        <Link href="/contact" className="underline underline-offset-4">
          {t.espace.aide.contact}
        </Link>
        {t.espace.aide.apres}
      </p>
    </>
  );
}
