import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

import { SubscriptionRequired } from "@/components/abonnements/subscription-required";
import { RequestForm } from "@/components/demandes/request-form";
import { SpaceHeading } from "@/components/shell/space-shell";
import { demandes } from "@/content/demandes";
import { abonnements } from "@/content/abonnements";
import { words } from "@/content/locale";
import { familyMayNow } from "@/lib/abonnements/subscriptions";
import { requireAccess } from "@/lib/auth/guard";
import { placeLine } from "@/lib/demandes/format";
import { familyRequestPath } from "@/lib/demandes/paths";
import { liveRequestsFrom, ownRequest } from "@/lib/demandes/requests";
import { dateWindow, isEditable, toHourMinute } from "@/lib/demandes/rules";
import { ownRequestAddress } from "@/lib/famille/request-address";
import { answersEver } from "@/lib/reservations/answers";

import { updateRequestAction } from "../../actions";
import { familyTab } from "@/lib/famille/tab-title";

const requis = words(abonnements).requis.actions;
const t = words(demandes);

export const metadata: Metadata = {
  title: familyTab(t.formulaire.titreModification),
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

/*
 * Editing an open request: the night (within its own kind's window, as of
 * today), the start time, the extra hours, the children with their ages, the
 * feedings, which a request published before the field gets here, and the night's rue, numéro
 * and boîte, the profile's for a request published before it had its own, and
 * the optional reason (demande-motif-facultatif). The
 * commune and the urgency stay as published. An answer waiting on it locks it (D-76).
 * Without a subscription the invitation line takes the form's place
 * (abonnements-acces).
 */
export default async function ModifierDemandePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await requireAccess(familyRequestPath(id));
  const request = await ownRequest(user.id, id);
  if (!request) notFound();

  const now = new Date();
  if (!(await familyMayNow(user.id, "modifier", now))) {
    return (
      <>
        <SpaceHeading user={user} title={t.formulaire.titreModification} />
        <SubscriptionRequired action={requis.modifier} />
      </>
    );
  }
  // One answer ever, on it or on any night of its regular request, locks it (JAM-302, Q4).
  const answered = await answersEver(user.id, request.id);
  if (!isEditable(request, answered, now)) redirect(`${familyRequestPath(request.id)}?erreur=nonModifiable`);
  const address = await ownRequestAddress(user.id, request.id);
  const dates = dateWindow(request.urgent, now);
  // The family's other open or booked nights: marked in the calendar, the edited request's own night not.
  const requested = Object.fromEntries(
    Object.entries(await liveRequestsFrom(user.id, dates.min)).filter(([, requestId]) => requestId !== request.id),
  );

  return (
    <>
      <SpaceHeading user={user} title={t.formulaire.titreModification} />
      <Link
        href={familyRequestPath(request.id)}
        className="w-fit rounded-md text-corps font-semibold text-texte underline underline-offset-4"
      >
        {t.boutons.retourDemande}
      </Link>
      <RequestForm
        action={updateRequestAction}
        mode="modification"
        dates={dates}
        requested={requested}
        commune={placeLine(request.postcode, request.locality)}
        id={request.id}
        defaults={{
          date: request.nightDate,
          heure: toHourMinute(request.startTime),
          heuresSupplementaires: String(request.extraHours),
          enfants: request.childAges.map((child) => ({ ageValeur: String(child.value), ageUnite: child.unit })),
          alimentation: [...request.feedings],
          rue: address?.street ?? "",
          numero: address?.houseNumber ?? "",
          boite: address?.box ?? "",
          motif: request.reason ?? "",
        }}
      />
    </>
  );
}
