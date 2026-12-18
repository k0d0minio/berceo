import type {
  Booking,
  CareRequest,
  CareRequestApplication,
  FamilyProfile,
  NightPass,
  ProfessionalAvailability,
  ProfessionalDocument,
  ProfessionalProfile,
  Subscription,
  User,
  UserConsent,
} from "@/db";
import type { ExportedRating } from "@/lib/avis/ratings";
import type { StoredAddress } from "@/lib/famille/request-address";

/**
 * « Télécharger mes données »: what Berceo keeps on one account, as a plain
 * object with French keys. Pure: the rows come in, the file's content comes
 * out. Every part is written field by field, so a column added to a table
 * later is not exported until it is named here, and none of these leaves:
 * Stripe ids, a document's storage key, another person's e-mail, phone,
 * address or id.
 */

export type ExportRows = {
  user: User;
  consents: UserConsent[];
  family: FamilyProfile | null;
  profile: ProfessionalProfile | null;
  communes: string[];
  reach: string[];
  availability: Pick<ProfessionalAvailability, "nightDate">[];
  declarations: { declaration: string; version: string; acceptedAt: Date }[];
  documents: Pick<ProfessionalDocument, "kind" | "fileName" | "uploadedAt">[];
  requests: CareRequest[];
  /** The address stored on each of her requests, by request id (`ownRequestAddresses`). */
  requestAddresses: Record<string, StoredAddress>;
  applications: CareRequestApplication[];
  bookings: Booking[];
  /** Her ratings (`ratingsForExport`): only the published ones on a confirmed garde reach the file. */
  ratingsGiven: ExportedRating[];
  ratingsReceived: ExportedRating[];
  /** Her marks (`marksForExport`). */
  marks: { profileId: string; createdAt: Date }[];
  subscriptions: Subscription[];
  nightPasses: NightPass[];
  /** Only the messages she wrote. */
  messages: { conversationId: string; body: string | null; createdAt: Date }[];
};

const scores = (r: ExportedRating) => ({
  note1: r.score1,
  note2: r.score2,
  note3: r.score3,
  note4: r.score4,
});

function buildBookings(rows: Booking[]) {
  return rows.map((b) => ({
    id: b.id,
    demande: b.requestId,
    nuit: b.nightDate,
    tarifNuitEur: b.nightRateEur,
    tarifHeureSupplementaireEur: b.extraHourRateEur,
    confirmeeLe: b.confirmedAt,
    statut: b.status,
    annuleeLe: b.cancelledAt,
    annuleePar: b.cancelledBy,
    typeAnnulation: b.cancellationKind,
    motifAnnulation: b.cancellationReason,
  }));
}

/** Only ratings already published (D-116) on a confirmed garde, as the in-app note counts them; without the garde's id. */
function buildRatings(given: ExportedRating[], received: ExportedRating[]) {
  const shown = (rows: ExportedRating[]) =>
    rows.filter((r) => r.published && r.bookingStatus === "confirmee").map((r) => ({ cote: r.raterSide, ...scores(r), creeLe: r.createdAt }));
  return { donnees: shown(given), recues: shown(received) };
}

function buildMessages(rows: ExportRows["messages"]) {
  return rows.map((m) => ({ conversation: m.conversationId, texte: m.body, envoyeLe: m.createdAt }));
}

function buildFamily(rows: ExportRows) {
  const f = rows.family;
  return {
    profilFamille: f && {
      communeIns: f.communeIns,
      codePostal: f.postcode,
      localite: f.locality,
      rue: f.street,
      numero: f.houseNumber,
      boite: f.box,
      notesAcces: f.accessNotes,
      contexte: f.context,
      creeLe: f.createdAt,
      modifieLe: f.updatedAt,
    },
    demandes: rows.requests.map((r) => ({
      id: r.id,
      statut: r.status,
      urgente: r.urgent,
      nuit: r.nightDate,
      heureDebut: r.startTime,
      heureDebutSouhaitee: r.requestedStartTime,
      heuresSupplementaires: r.extraHours,
      agesEnfants: r.childAges,
      alimentation: r.feedings,
      communeIns: r.communeIns,
      codePostal: r.postcode,
      localite: r.locality,
      rue: rows.requestAddresses[r.id]?.street ?? null,
      numero: rows.requestAddresses[r.id]?.houseNumber ?? null,
      boite: rows.requestAddresses[r.id]?.box ?? null,
      motif: r.reason,
      annuleeLe: r.cancelledAt,
      creeLe: r.createdAt,
    })),
    reservations: buildBookings(rows.bookings),
    favoris: rows.marks.map((x) => ({ profil: x.profileId, ajouteLe: x.createdAt })),
    abonnements: rows.subscriptions.map((s) => ({
      formule: s.plan,
      statut: s.status,
      finDePeriode: s.currentPeriodEnd,
      finPrevueLe: s.cancelsAt,
      termineLe: s.endedAt,
      codePromo: s.promotionCode,
      reduction: s.amountDiscount,
      creeLe: s.createdAt,
    })),
    passesNuit: rows.nightPasses.map((p) => ({
      statut: p.status,
      montant: p.amountTotal,
      codePromo: p.promotionCode,
      reduction: p.amountDiscount,
      payeLe: p.paidAt,
      termineLe: p.endedAt,
      creeLe: p.createdAt,
    })),
  };
}

function buildProfessional(rows: ExportRows) {
  const p = rows.profile;
  return {
    profilProfessionnelle: p && {
      statut: p.status,
      profession: p.profession,
      formationsComplementaires: p.formationsComplementaires,
      tarifNuitEur: p.nightRateEur,
      tarifHeureSupplementaireEur: p.extraHourRateEur,
      rayonKm: p.zoneRadiusKm,
      toutelaBelgique: p.zoneWholeBelgium,
      presentation: p.bio,
      numeroInami: p.inamiNumber,
      envoyeLe: p.submittedAt,
      creeLe: p.createdAt,
      modifieLe: p.updatedAt,
    },
    communes: rows.communes,
    communesAtteintes: rows.reach,
    disponibilites: rows.availability.map((a) => a.nightDate),
    declarations: rows.declarations.map((d) => ({
      declaration: d.declaration,
      version: d.version,
      accepteeLe: d.acceptedAt,
    })),
    documents: rows.documents.map((d) => ({ type: d.kind, nom: d.fileName, ajouteLe: d.uploadedAt })),
    reponses: rows.applications.map((a) => ({
      demande: a.requestId,
      statut: a.status,
      tarifNuitEur: a.nightRateEur,
      tarifHeureSupplementaireEur: a.extraHourRateEur,
      heureProposee: a.proposedStartTime,
      repondueLe: a.answeredAt,
    })),
    reservations: buildBookings(rows.bookings),
  };
}

/** The file's content for the holder of `rows.user`, by her role. An admin has none. */
export function buildExport(rows: ExportRows, now: Date) {
  const u = rows.user;
  return {
    exporteLe: now,
    compte: {
      prenom: u.firstName,
      nom: u.lastName,
      email: u.email,
      telephone: u.phone,
      role: u.role,
      creeLe: u.createdAt,
      suspenduLe: u.suspendedAt,
    },
    consentements: rows.consents.map((c) => ({ document: c.document, version: c.version, accepteLe: c.acceptedAt })),
    ...(u.role === "parent" ? buildFamily(rows) : buildProfessional(rows)),
    evaluations: buildRatings(rows.ratingsGiven, rows.ratingsReceived),
    messagesEcrits: buildMessages(rows.messages),
  };
}

/** `berceo-mes-donnees-YYYY-MM-DD.json`, by the server's date. */
export function exportFileName(now: Date): string {
  return `berceo-mes-donnees-${now.toISOString().slice(0, 10)}.json`;
}
