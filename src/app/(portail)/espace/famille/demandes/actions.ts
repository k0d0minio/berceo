"use server";

import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { after } from "next/server";

import { familyMayNow } from "@/lib/abonnements/subscriptions";
import { requireAccess } from "@/lib/auth/guard";
import { siteOrigin } from "@/lib/site-origin";
import { SPACES } from "@/lib/auth/routing";
import { profileReturningTo } from "@/lib/famille/paths";
import { notifyUrgentRequest } from "@/lib/demandes/notify";
import { FAMILY_REQUESTS_PATH, NEW_REQUEST_PATH, familyRequestPath } from "@/lib/demandes/paths";
import {
  cancelRequest,
  cancelSeries,
  logWriteError,
  ownRequest,
  publishRequest,
  liveRequestOn,
  publishSeries,
  setPriority,
  updateRequest,
  UUID,
  type PublishPlace,
  type PublishResult,
  type SeriesResult,
} from "@/lib/demandes/requests";
import { isEditable } from "@/lib/demandes/rules";
import { answersEver, republishRequest, type RepublishResult } from "@/lib/reservations/answers";
import { bookAnswer, bookSeries, type AcceptResult, type SeriesBookResult } from "@/lib/reservations/bookings";
import {
  notifyBooking,
  notifyDeclined,
  notifyPriority,
  notifySeriesBooking,
  notifySeriesPriority,
} from "@/lib/reservations/notify";
import { familyBookingPath, priorityPath } from "@/lib/reservations/paths";
import { republishSeries } from "@/lib/reservations/republish-series";
import type { RepublishSeriesResult } from "@/lib/reservations/republish-series-rules";
import { publicProfile } from "@/lib/reservations/profiles";
import {
  readRequestForm,
  validateRequest,
  type RequestErrors,
  type RequestInput,
  type RequestValues,
  type SeriesNight,
} from "@/lib/demandes/validation";

/*
 * The family's request actions. The user is the session's, never the form's:
 * `requireAccess` answers for a parent and sends anyone else away, and every
 * write is scoped to her own rows, so an id that is not hers changes nothing
 * and reads as not found. Messages are catalogue keys; the form looks the
 * words up. Ids bound on a page are lookup keys only, checked again here (a
 * bound argument can be rewritten by the caller). The e-mails a write owes go
 * after the response (`after()`), so a failed send never undoes the write.
 * Publishing, editing, booking and the priority request read the
 * subscription's gate again before the write (abonnements-acces): a refusal
 * goes back to the page, which shows the invitation line in the action's
 * place. Cancelling never closes.
 */

export type RequestState = {
  errors?: RequestErrors;
  message?: "generique" | "nonModifiable";
  /** Regular nights she already holds a request for (D-65): the form names them. */
  conflits?: string[];
  /** A night refused as a duplicate: the request she already holds for it, for the link. */
  existing?: { date: string; id: string };
  /** What was typed, so a refused form keeps it. */
  values?: RequestInput;
};

/** The request she already holds for `date`, for the refusal's link; none when it cannot be read. */
async function existingOn(userId: string, date: string): Promise<RequestState["existing"]> {
  try {
    const id = await liveRequestOn(userId, date);
    return id ? { date, id } : undefined;
  } catch (error) {
    logWriteError("existing request not read", { userId }, error);
    return undefined;
  }
}

export async function publishRequestAction(
  _previous: RequestState,
  form: FormData,
): Promise<RequestState> {
  const user = await requireAccess(NEW_REQUEST_PATH);
  // Which form she posted: the urgent one only accepts tonight or tomorrow
  // night, the normal one only later nights, so the flag cannot widen either.
  const urgent = form.get("urgente") === "1";
  const now = new Date();
  if (!(await familyMayNow(user.id, "publier", now))) redirect(NEW_REQUEST_PATH);

  const input = readRequestForm(form);
  const checked = validateRequest(input, { urgent, now, publishing: true });
  if (!checked.ok) return { errors: checked.errors, values: input };

  // Published from a professional's profile: she must still be validated (D-71).
  const priorityId = String(form.get("priorite") ?? "");
  const priority = priorityId ? await publicProfile(priorityId) : null;
  if (priorityId && !priority) return { message: "generique", values: input };

  // A publication always reads the commune: the check refused the form without one.
  const { locality, address } = checked.place;
  if (!locality) return { errors: { commune: "requis" }, values: input };

  if (checked.nights) {
    const place = { locality, address };
    return publishSeriesOf(user.id, checked.values, checked.nights, place, now, priority?.id ?? null, input);
  }

  let result: PublishResult;
  try {
    result = await publishRequest(
      user.id,
      checked.values,
      { locality, address },
      urgent,
      now,
      priority?.id ?? null,
    );
  } catch (error) {
    logWriteError("request not published", { userId: user.id }, error);
    return { message: "generique", values: input };
  }

  if (!result.ok) {
    if (result.reason === "commune") {
      redirect(profileReturningTo({ urgente: urgent ? "1" : undefined, pour: priority?.id }));
    }
    return {
      errors: { date: "doublon" },
      existing: await existingOn(user.id, checked.values.nightDate),
      values: input,
    };
  }

  if (urgent || priority) {
    const origin = await siteOrigin();
    const id = result.id;
    // After the response: the family sees her request at once, the e-mails follow.
    after(async () => {
      if (urgent) await notifyUrgentRequest(id, origin);
      if (priority) await notifyPriority(id, origin);
    });
  }

  revalidatePath(SPACES.parent, "layout");
  redirect(`${familyRequestPath(result.id)}?publiee=${urgent ? "urgente" : "1"}`);
}

/**
 * « Nuits régulières » (demande-nuits-regulieres): every night at once, or
 * none. A night she already holds is named on the form. Sent from a
 * professional's profile, the series goes to her in one e-mail (D-71). Back
 * on « Mes demandes », where the series reads as one card.
 */
async function publishSeriesOf(
  userId: string,
  values: RequestValues,
  nights: readonly SeriesNight[],
  place: PublishPlace,
  now: Date,
  priorityId: string | null,
  input: RequestInput,
): Promise<RequestState> {
  let result: SeriesResult;
  try {
    result = await publishSeries(userId, values, nights, place, now, priorityId);
  } catch (error) {
    logWriteError("series not published", { userId, nights: nights.length }, error);
    return { message: "generique", values: input };
  }

  if (!result.ok) {
    if (result.reason === "commune") redirect(profileReturningTo({ pour: priorityId ?? undefined }));
    return { errors: { nuits: "doublon" }, conflits: result.nights, values: input };
  }

  if (priorityId) {
    const origin = await siteOrigin();
    const ids = result.ids;
    after(() => notifySeriesPriority(ids, origin));
  }

  revalidatePath(SPACES.parent, "layout");
  redirect(`${FAMILY_REQUESTS_PATH}?publiees=${result.ids.length}`);
}

export async function updateRequestAction(
  _previous: RequestState,
  form: FormData,
): Promise<RequestState> {
  const user = await requireAccess(FAMILY_REQUESTS_PATH);
  const id = String(form.get("id") ?? "");
  const existing = await ownRequest(user.id, id);
  if (!existing) notFound();

  const now = new Date();
  if (!(await familyMayNow(user.id, "modifier", now))) redirect(familyRequestPath(existing.id));
  const input = readRequestForm(form);
  // One answer ever, on it or on any night of its regular request, locks it (JAM-302, Q4).
  const answered = await answersEver(user.id, existing.id);
  if (!isEditable(existing, answered, now)) return { message: "nonModifiable", values: input };

  // The urgency is the stored one: an edit never turns one kind into the other.
  // The stored night may stay as it is; a new one must be in today's window.
  const checked = validateRequest(input, {
    urgent: existing.urgent,
    now,
    publishing: false,
    storedDate: existing.nightDate,
  });
  if (!checked.ok) return { errors: checked.errors, values: input };

  let result: Awaited<ReturnType<typeof updateRequest>>;
  try {
    result = await updateRequest(user.id, id, checked.values, checked.place.address, now);
  } catch (error) {
    logWriteError("request not updated", { userId: user.id, requestId: id }, error);
    return { message: "generique", values: input };
  }
  if (result === "doublon") {
    return {
      errors: { date: "doublon" },
      existing: await existingOn(user.id, checked.values.nightDate),
      values: input,
    };
  }
  if (result === "nonModifiable") return { message: "nonModifiable", values: input };

  revalidatePath(SPACES.parent, "layout");
  redirect(`${familyRequestPath(id)}?modifiee=1`);
}

export async function cancelRequestAction(id: string): Promise<void> {
  const user = await requireAccess(FAMILY_REQUESTS_PATH);
  // The id is only a lookup key: the write is scoped to her own open request.
  const existing = await ownRequest(user.id, String(id));
  if (!existing) notFound();

  let result: Awaited<ReturnType<typeof cancelRequest>>;
  try {
    result = await cancelRequest(user.id, existing.id, new Date());
  } catch (error) {
    logWriteError("request not cancelled", { userId: user.id, requestId: existing.id }, error);
    redirect(`${familyRequestPath(existing.id)}?erreur=generique`);
  }

  // The answers that waited on it are declined; each professional is told (D-76).
  if (result.declined.length > 0) {
    const origin = await siteOrigin();
    const declined = result.declined;
    after(() => notifyDeclined(declined, origin));
  }

  revalidatePath(SPACES.parent, "layout");
  redirect(
    `${familyRequestPath(existing.id)}?${result.result === "ok" ? "annulee=1" : "erreur=nonModifiable"}`,
  );
}

/**
 * « Annuler toutes les nuits » (demande-nuits-regulieres): her open nights of
 * the series are cancelled, and the answers that waited on them are declined
 * and told (D-76). A booked night keeps its garde. The id is only a lookup key:
 * the write is scoped to her own rows.
 */
export async function cancelSeriesAction(seriesId: string): Promise<void> {
  const user = await requireAccess(FAMILY_REQUESTS_PATH);
  const id = String(seriesId);
  if (!UUID.test(id)) notFound();

  let result: Awaited<ReturnType<typeof cancelSeries>>;
  try {
    result = await cancelSeries(user.id, id, new Date());
  } catch (error) {
    logWriteError("series not cancelled", { userId: user.id, seriesId: id }, error);
    redirect(`${FAMILY_REQUESTS_PATH}?erreur=generique`);
  }

  if (result.declined.length > 0) {
    const origin = await siteOrigin();
    const declined = result.declined;
    after(() => notifyDeclined(declined, origin));
  }

  revalidatePath(SPACES.parent, "layout");
  redirect(
    `${FAMILY_REQUESTS_PATH}?${result.cancelled > 0 ? `annulees=${result.cancelled}` : "erreur=nonModifiable"}`,
  );
}

/**
 * « Accepter et réserver », confirmed in the summary: books the garde at once,
 * with no service fee and no Stripe page (JAM-623). The booking holds every
 * rule again in its transaction. A refusal reads today's message on the
 * request's page; a booking sends the e-mails after the response.
 */
export async function acceptAnswerAction(
  requestId: string,
  applicationId: string,
  /** The proposed start she read and confirmed on the récapitulatif (JAM-306); empty for none. */
  confirmedProposals: string = "",
): Promise<void> {
  const user = await requireAccess(FAMILY_REQUESTS_PATH);
  const id = String(requestId);
  if (!UUID.test(id)) notFound();
  if (!(await familyMayNow(user.id, "reserver", new Date()))) redirect(familyRequestPath(id));

  let result: AcceptResult;
  try {
    result = await bookAnswer(user.id, id, String(applicationId), String(confirmedProposals), new Date());
  } catch (error) {
    logWriteError("answer not booked", { userId: user.id, requestId: id }, error);
    redirect(`${familyRequestPath(id)}?paiement=erreur`);
  }

  // Its own key: « nonModifiable » here is about booking, not about editing.
  if (!result.ok) redirect(`${familyRequestPath(id)}?refus=${result.reason}`);

  const origin = await siteOrigin();
  const { bookingId, declined } = result;
  after(() => notifyBooking(bookingId, declined, origin));
  revalidatePath(SPACES.parent, "layout");
  redirect(`${familyBookingPath(bookingId)}?confirmee=1`);
}

/**
 * « Accepter et réserver » on a regular request (JAM-302, JAM-623): books
 * every open night with this professional at once, with no service fee.
 * `requestId` is the night whose page she is on, for the way back; every id
 * is only a lookup key.
 */
export async function acceptSeriesAction(
  seriesId: string,
  requestId: string,
  profileId: string,
  /** The proposed starts she read and confirmed on the récapitulatif (JAM-306); empty for none. */
  confirmedProposals: string = "",
): Promise<void> {
  const user = await requireAccess(FAMILY_REQUESTS_PATH);
  const series = String(seriesId);
  const id = String(requestId);
  if (!UUID.test(series) || !UUID.test(id)) notFound();
  if (!(await familyMayNow(user.id, "reserver", new Date()))) redirect(familyRequestPath(id));

  let result: SeriesBookResult;
  try {
    result = await bookSeries(user.id, series, String(profileId), String(confirmedProposals), new Date());
  } catch (error) {
    logWriteError("series not booked", { userId: user.id, seriesId: series }, error);
    redirect(`${familyRequestPath(id)}?paiement=erreur`);
  }

  if (!result.ok) redirect(`${familyRequestPath(id)}?refus=${result.reason}`);

  const origin = await siteOrigin();
  const { bookingIds, declined } = result;
  after(() => notifySeriesBooking(bookingIds, declined, origin));
  revalidatePath(SPACES.parent, "layout");
  redirect(`${familyBookingPath(bookingIds[0])}?confirmee=1`);
}

/**
 * « Republier ma demande » (D-70): the waiting answers are declined and told,
 * and the request goes out again: an urgent one by e-mail at once, a normal
 * one in the next digest.
 */
export async function republishRequestAction(requestId: string): Promise<void> {
  const user = await requireAccess(FAMILY_REQUESTS_PATH);
  const id = String(requestId);
  if (!UUID.test(id)) notFound();
  if (!(await familyMayNow(user.id, "publier", new Date()))) redirect(familyRequestPath(id));

  let result: RepublishResult;
  try {
    result = await republishRequest(user.id, id, new Date());
  } catch (error) {
    logWriteError("request not republished", { userId: user.id, requestId: id }, error);
    redirect(`${familyRequestPath(id)}?erreur=generique`);
  }

  if (!result.ok) redirect(`${familyRequestPath(id)}?refus=republication`);

  const origin = await siteOrigin();
  const { urgent, declined } = result;
  after(async () => {
    await notifyDeclined(declined, origin);
    if (urgent) await notifyUrgentRequest(id, origin);
  });

  revalidatePath(SPACES.parent, "layout");
  redirect(`${familyRequestPath(id)}?republiee=1`);
}

/**
 * « Republier ma demande » on a regular request (JAM-353): the answers that
 * wait on its open nights are declined, each professional is told one time,
 * and the next digest carries the request again. A regular request is never
 * urgent, so no e-mail goes at once. `requestId` is the night whose page she
 * is on, for the way back. Each id is only a lookup key: the write is scoped
 * to her own rows.
 */
export async function republishSeriesAction(seriesId: string, requestId: string): Promise<void> {
  const user = await requireAccess(FAMILY_REQUESTS_PATH);
  const series = String(seriesId);
  const id = String(requestId);
  if (!UUID.test(series) || !UUID.test(id)) notFound();
  if (!(await familyMayNow(user.id, "publier", new Date()))) redirect(familyRequestPath(id));

  let result: RepublishSeriesResult;
  try {
    result = await republishSeries(user.id, series, new Date());
  } catch (error) {
    logWriteError("series not republished", { userId: user.id, seriesId: series }, error);
    redirect(`${familyRequestPath(id)}?erreur=generique`);
  }

  if (!result.ok) redirect(`${familyRequestPath(id)}?refus=republication`);

  if (result.declined.length > 0) {
    const origin = await siteOrigin();
    const declined = result.declined;
    // One e-mail for each professional: `notifyDeclined` tells a regular request one time (JAM-302).
    after(() => notifyDeclined(declined, origin));
  }

  revalidatePath(SPACES.parent, "layout");
  redirect(`${familyRequestPath(id)}?republiee=1`);
}

/** « Lui envoyer cette demande »: one of her open requests, sent in priority to a validated professional (D-71). */
export async function sendInPriorityAction(profileId: string, requestId: string): Promise<void> {
  const user = await requireAccess(FAMILY_REQUESTS_PATH);
  const profile = String(profileId);
  const id = String(requestId);
  if (!UUID.test(profile) || !UUID.test(id)) notFound();
  if (!(await familyMayNow(user.id, "priorite", new Date()))) redirect(priorityPath(profile));

  let result: Awaited<ReturnType<typeof setPriority>>;
  try {
    result = await setPriority(user.id, id, profile, new Date());
  } catch (error) {
    logWriteError("priority not set", { userId: user.id, requestId: id }, error);
    redirect(`${priorityPath(profile)}?erreur=1`);
  }

  if (result !== "ok") redirect(`${priorityPath(profile)}?erreur=1`);

  const origin = await siteOrigin();
  after(() => notifyPriority(id, origin));

  revalidatePath(SPACES.parent, "layout");
  redirect(`${priorityPath(profile)}?envoyee=1`);
}
