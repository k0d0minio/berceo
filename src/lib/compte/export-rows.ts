import "server-only";

import { and, eq } from "drizzle-orm";

import {
  bookings,
  careRequestApplications,
  careRequests,
  conversations,
  db,
  familyProfiles,
  favourites,
  messages,
  nightPasses,
  professionalAvailability,
  professionalCommunes,
  professionalDeclarations,
  professionalDocuments,
  professionalProfiles,
  professionalReach,
  ratings,
  subscriptions,
  userConsents,
  type User,
} from "@/db";

import type { ExportRows } from "./export";

/** Every row of `user`'s own, for `buildExport`. Reads only; the document's storage key is never selected. */
export async function loadExportRows(user: User): Promise<ExportRows> {
  const isFamily = user.role === "parent";
  const [profile] = isFamily
    ? []
    : await db.select().from(professionalProfiles).where(eq(professionalProfiles.userId, user.id));
  const profileId = profile?.id;

  const [consents, [family], ratingsGiven, ratingsReceived] = await Promise.all([
    db.select().from(userConsents).where(eq(userConsents.userId, user.id)),
    db.select().from(familyProfiles).where(eq(familyProfiles.userId, user.id)),
    db.select().from(ratings).where(eq(ratings.raterUserId, user.id)),
    db.select().from(ratings).where(eq(ratings.ratedUserId, user.id)),
  ]);

  const conversationFilter = isFamily
    ? eq(conversations.familyUserId, user.id)
    : profileId
      ? eq(conversations.profileId, profileId)
      : undefined;
  const author = isFamily ? "famille" : "professionnelle";
  const written = conversationFilter
    ? await db
        .select({ conversationId: messages.conversationId, body: messages.body, createdAt: messages.createdAt })
        .from(messages)
        .innerJoin(conversations, eq(messages.conversationId, conversations.id))
        .where(and(conversationFilter, eq(messages.author, author)))
    : [];

  if (isFamily) {
    const [requests, bookingRows, favouriteRows, subscriptionRows, passRows] = await Promise.all([
      db.select().from(careRequests).where(eq(careRequests.familyUserId, user.id)),
      db.select().from(bookings).where(eq(bookings.familyUserId, user.id)),
      db.select().from(favourites).where(eq(favourites.familyUserId, user.id)),
      db.select().from(subscriptions).where(eq(subscriptions.userId, user.id)),
      db.select().from(nightPasses).where(eq(nightPasses.userId, user.id)),
    ]);
    return {
      user, consents, family: family ?? null, profile: null, communes: [], reach: [], availability: [],
      declarations: [], documents: [], requests, applications: [], bookings: bookingRows, ratingsGiven,
      ratingsReceived, favourites: favouriteRows, subscriptions: subscriptionRows, nightPasses: passRows,
      messages: written,
    };
  }

  if (!profileId) {
    return {
      user, consents, family: null, profile: null, communes: [], reach: [], availability: [], declarations: [],
      documents: [], requests: [], applications: [], bookings: [], ratingsGiven, ratingsReceived,
      favourites: [], subscriptions: [], nightPasses: [], messages: written,
    };
  }

  const [communes, reach, availability, declarations, documents, applications, bookingRows] = await Promise.all([
    db.select().from(professionalCommunes).where(eq(professionalCommunes.profileId, profileId)),
    db.select().from(professionalReach).where(eq(professionalReach.profileId, profileId)),
    db.select().from(professionalAvailability).where(eq(professionalAvailability.profileId, profileId)),
    db.select().from(professionalDeclarations).where(eq(professionalDeclarations.profileId, profileId)),
    db
      .select({
        kind: professionalDocuments.kind,
        fileName: professionalDocuments.fileName,
        uploadedAt: professionalDocuments.uploadedAt,
      })
      .from(professionalDocuments)
      .where(eq(professionalDocuments.profileId, profileId)),
    db.select().from(careRequestApplications).where(eq(careRequestApplications.profileId, profileId)),
    db.select().from(bookings).where(eq(bookings.profileId, profileId)),
  ]);
  return {
    user, consents, family: null, profile, communes: communes.map((c) => c.communeIns),
    reach: reach.map((c) => c.communeIns), availability, declarations, documents, requests: [], applications,
    bookings: bookingRows, ratingsGiven, ratingsReceived, favourites: [], subscriptions: [], nightPasses: [],
    messages: written,
  };
}
