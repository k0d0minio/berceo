import { randomUUID } from "node:crypto";

import type {
  adminJournal,
  bookings,
  careRequestApplications,
  careRequests,
  ChildAge,
  conversations,
  CreditOrigin,
  credits,
  familyProfiles,
  favourites,
  Feeding,
  messages,
  nightPasses,
  payments,
  Profession,
  professionalAvailability,
  professionalCommunes,
  professionalDeclarations,
  professionalDocuments,
  professionalProfiles,
  professionalReach,
  ProfileStatus,
  ratingInvitations,
  ratings,
  registrationFees,
  SubscriptionPlan,
  subscriptions,
  userConsents,
  UserRole,
  users,
} from "../../src/db/schema";
import { consentRows } from "../../src/lib/auth/consent";
import { findLocality } from "../../src/lib/communes";
import { communesWithin } from "../../src/lib/communes/distance";
import { DECLARATIONS, DECLARATIONS_VERSION } from "../../src/lib/professionnelle/rules";

import { inventedAddress, inventedAuthId, signInAddress } from "../../src/lib/demo/accounts";
import { demoDocumentKey, demoPhotoKey } from "../../src/lib/demo/files";

/**
 * The data set of the local demo (JAM-462), built in memory. Pure: no database,
 * no Stripe, no e-mail. `scripts/demo/seed.ts` writes the rows in one batch.
 *
 * Every person is invented. The three sign-in accounts carry the Neon Auth ids
 * that the seed gives (`identities`). Every Stripe id is a made-up `*_demo_*`
 * string that Stripe never issued. The dates are relative to `today`, so the
 * gardes are past, tonight and to come on each day the seed runs.
 *
 * Since JAM-623 (2026-12-01) the family pays no service fee and a cancellation
 * moves no money. The gardes of more than 30 days ago keep the fee and the
 * credits of before; the newer gardes have neither.
 */

export type DemoIdentities = Record<UserRole, string>;

/** A demo account, as the seed prints it. */
export type DemoAccount = {
  id: string;
  key: string;
  email: string;
  name: string;
  role: UserRole;
  /** True for the three accounts that sign in. */
  signIn: boolean;
  note: string;
};

export type DemoRows = {
  users: (typeof users.$inferInsert)[];
  userConsents: (typeof userConsents.$inferInsert)[];
  families: (typeof familyProfiles.$inferInsert)[];
  professionalProfiles: (typeof professionalProfiles.$inferInsert)[];
  professionalCommunes: (typeof professionalCommunes.$inferInsert)[];
  professionalReach: (typeof professionalReach.$inferInsert)[];
  professionalDocuments: (typeof professionalDocuments.$inferInsert)[];
  professionalDeclarations: (typeof professionalDeclarations.$inferInsert)[];
  professionalAvailability: (typeof professionalAvailability.$inferInsert)[];
  registrationFees: (typeof registrationFees.$inferInsert)[];
  subscriptions: (typeof subscriptions.$inferInsert)[];
  nightPasses: (typeof nightPasses.$inferInsert)[];
  careRequests: (typeof careRequests.$inferInsert)[];
  applications: (typeof careRequestApplications.$inferInsert)[];
  bookings: (typeof bookings.$inferInsert)[];
  payments: (typeof payments.$inferInsert)[];
  conversations: (typeof conversations.$inferInsert)[];
  messages: (typeof messages.$inferInsert)[];
  ratings: (typeof ratings.$inferInsert)[];
  ratingInvitations: (typeof ratingInvitations.$inferInsert)[];
  favourites: (typeof favourites.$inferInsert)[];
  credits: (typeof credits.$inferInsert)[];
  adminJournal: (typeof adminJournal.$inferInsert)[];
};

export type DemoData = { rows: DemoRows; accounts: DemoAccount[] };

/** Builds the data set. `today` is the day of the seed in Brussels, `YYYY-MM-DD`. */
export function buildDemoData(today: string, identities: DemoIdentities): DemoData {
  // -------------------------------------------------------------------------
  // Time, in Brussels
  // -------------------------------------------------------------------------

  /** The date `offset` days from today, `YYYY-MM-DD`. */
  function day(offset: number): string {
    const date = new Date(`${today}T12:00:00Z`);
    date.setUTCDate(date.getUTCDate() + offset);
    return date.toISOString().slice(0, 10);
  }

  /** The moment `hh:mm` in Brussels on the day `offset` days from today. */
  function at(offset: number, hm: string): Date {
    const date = day(offset);
    const probe = new Date(`${date}T12:00:00Z`);
    const zone = new Intl.DateTimeFormat("en-US", { timeZone: "Europe/Brussels", timeZoneName: "longOffset" })
      .formatToParts(probe)
      .find((part) => part.type === "timeZoneName")!
      .value.replace("GMT", "");
    return new Date(`${date}T${hm}:00${zone || "+00:00"}`);
  }

  const plusMinutes = (date: Date, minutes: number) => new Date(date.getTime() + minutes * 60_000);
  const plusMonths = (date: Date, months: number) => {
    const next = new Date(date);
    next.setUTCMonth(next.getUTCMonth() + months);
    return next;
  };

  const rows: DemoRows = {
    users: [],
    userConsents: [],
    families: [],
    professionalProfiles: [],
    professionalCommunes: [],
    professionalReach: [],
    professionalDocuments: [],
    professionalDeclarations: [],
    professionalAvailability: [],
    registrationFees: [],
    subscriptions: [],
    nightPasses: [],
    careRequests: [],
    applications: [],
    bookings: [],
    payments: [],
    conversations: [],
    messages: [],
    ratings: [],
    ratingInvitations: [],
    favourites: [],
    credits: [],
    adminJournal: [],
  };
  const accounts: DemoAccount[] = [];

  // -------------------------------------------------------------------------
  // People
  // -------------------------------------------------------------------------

  function person(
    key: string,
    role: UserRole,
    firstName: string,
    lastName: string,
    phone: string | null,
    note: string,
    options: { signIn?: boolean; extra?: Partial<typeof users.$inferInsert> } = {},
  ): DemoAccount {
    const id = randomUUID();
    const signIn = options.signIn ?? false;
    const email = signIn ? signInAddress(role) : inventedAddress(key);
    const authUserId = signIn ? identities[role] : inventedAuthId(key);
    const createdAt = at(-90, "10:00");
    rows.users.push({ id, authUserId, email, firstName, lastName, phone, role, createdAt, updatedAt: createdAt, ...options.extra });
    rows.userConsents.push(...consentRows(id).map((row) => ({ ...row, acceptedAt: createdAt })));
    const account: DemoAccount = { id, key, email, name: `${firstName} ${lastName}`, role, signIn, note };
    accounts.push(account);
    return account;
  }

  // --- The founders ---------------------------------------------------------

  const camille = person("fondatrice-camille", "admin", "Camille", "Lambert", "+32470000101", "fondatrice, le back-office", {
    signIn: true,
  });
  const elise = person("fondatrice-elise", "admin", "Élise", "Dumont", "+32470000102", "fondatrice");
  const founder = (account: DemoAccount) => ({ adminUserId: account.id, adminName: account.name });

  // --- The families ---------------------------------------------------------

  type Family = DemoAccount & {
    commune: { ins: string; postcode: string; locality: string };
    street: string;
    number: string;
  };

  function family(input: {
    key: string;
    firstName: string;
    lastName: string;
    phone: string;
    postcode: string;
    locality: string;
    street: string;
    number: string;
    context: string | null;
    plan: SubscriptionPlan | null;
    nightPass?: boolean;
    note: string;
    signIn?: boolean;
  }): Family {
    const found = findLocality(input.postcode, input.locality);
    if (!found) throw new Error(`unknown locality ${input.postcode} ${input.locality}`);
    const paying = input.plan !== null || input.nightPass === true;
    const account = person(input.key, "parent", input.firstName, input.lastName, input.phone, input.note, {
      signIn: input.signIn,
      extra: {
        signupPlan: input.plan,
        signupNightPass: input.nightPass ?? false,
        stripeCustomerId: paying ? `cus_demo_${input.key.replace(/-/g, "_")}` : null,
        welcomeSentAt: at(-90, "10:05"),
      },
    });
    rows.families.push({
      userId: account.id,
      communeIns: found.ins,
      postcode: input.postcode,
      locality: input.locality,
      street: input.street,
      houseNumber: input.number,
      context: input.context,
      createdAt: at(-90, "10:10"),
      updatedAt: at(-90, "10:10"),
    });
    return {
      ...account,
      commune: { ins: found.ins, postcode: input.postcode, locality: input.locality },
      street: input.street,
      number: input.number,
    };
  }

  function subscribe(f: Family, plan: SubscriptionPlan, status: "active" | "impayee") {
    const key = f.key.replace(/-/g, "_");
    rows.subscriptions.push({
      userId: f.id,
      plan,
      status,
      stripeCustomerId: `cus_demo_${key}`,
      stripeSubscriptionId: `sub_demo_${key}`,
      stripeCheckoutSessionId: `cs_demo_sub_${key}`,
      currentPeriodEnd: status === "active" ? at(20, "10:00") : at(-2, "10:00"),
      graceEndsAt: status === "impayee" ? at(5, "10:00") : null,
      amountDiscount: 0,
      createdAt: at(-60, "10:20"),
      updatedAt: at(-10, "10:20"),
    });
  }

  const laura = family({
    key: "famille-serenite", firstName: "Laura", lastName: "Janssens", phone: "+32470000201",
    postcode: "1050", locality: "Ixelles", street: "Rue du Bailli", number: "42",
    context: "Premier enfant, né début octobre.", plan: "serenite",
    note: "abonnement Sérénité, la famille principale du film", signIn: true,
  });
  const sophie = family({
    key: "famille-decouverte", firstName: "Sophie", lastName: "Martin", phone: "+32470000202",
    postcode: "1040", locality: "Etterbeek", street: "Avenue d'Auderghem", number: "118",
    context: null, plan: "decouverte", note: "abonnement Découverte",
  });
  const julie = family({
    key: "famille-parenthese", firstName: "Julie", lastName: "Peeters", phone: "+32470000203",
    postcode: "1180", locality: "Uccle", street: "Rue Vanderkindere", number: "7",
    context: "Deux enfants, la grande a trois ans.", plan: "parenthese", note: "abonnement Parenthèse",
  });
  const marie = family({
    key: "famille-premium", firstName: "Marie", lastName: "Dubois", phone: "+32470000204",
    postcode: "1200", locality: "Woluwe-Saint-Lambert", street: "Avenue de Broqueville", number: "55",
    context: null, plan: "premium", note: "abonnement Premium",
  });
  const claire = family({
    key: "famille-une-nuit", firstName: "Claire", lastName: "Lemaire", phone: "+32470000205",
    postcode: "5000", locality: "Namur", street: "Rue de Fer", number: "21",
    context: null, plan: null, nightPass: true, note: "plan Une nuit, payé",
  });
  const anne = family({
    key: "famille-impayee", firstName: "Anne", lastName: "Simon", phone: "+32470000206",
    postcode: "4000", locality: "Liège", street: "Boulevard d'Avroy", number: "90",
    context: null, plan: "serenite", note: "abonnement Sérénité impayé, dans son délai de grâce",
  });
  family({
    key: "famille-sans-abonnement", firstName: "Hélène", lastName: "Leclercq", phone: "+32470000207",
    postcode: "1030", locality: "Schaerbeek", street: "Avenue Louis Bertrand", number: "13",
    context: null, plan: null, note: "sans abonnement",
  });

  subscribe(laura, "serenite", "active");
  subscribe(sophie, "decouverte", "active");
  subscribe(julie, "parenthese", "active");
  subscribe(marie, "premium", "active");
  subscribe(anne, "serenite", "impayee");
  rows.nightPasses.push({
    userId: claire.id,
    status: "payee",
    stripeCustomerId: "cus_demo_famille_une_nuit",
    stripeCheckoutSessionId: "cs_demo_pass_famille_une_nuit",
    stripePaymentIntentId: "pi_demo_pass_famille_une_nuit",
    amountTotal: 1475,
    amountDiscount: 0,
    paidAt: at(-1, "09:30"),
    createdAt: at(-1, "09:20"),
    updatedAt: at(-1, "09:30"),
  });

  // --- The professionals ----------------------------------------------------

  type Pro = DemoAccount & { profileId: string; nightRate: number; extraRate: number };

  function professional(input: {
    key: string;
    firstName: string;
    lastName: string;
    phone: string;
    n: number;
    status: ProfileStatus;
    profession: Profession;
    nightRate: number;
    extraRate: number;
    communes: string[];
    radius: 0 | 10 | 20 | 30;
    bio: string;
    formations: string;
    note: string;
    reviewReason?: string;
    fee?: "payee" | "dispensee";
    signIn?: boolean;
  }): Pro {
    const account = person(input.key, "professionnel", input.firstName, input.lastName, input.phone, input.note, {
      signIn: input.signIn,
    });
    const profileId = randomUUID();
    const validated = input.status === "valide";
    const submittedAt = validated ? at(-75, "14:00") : at(-2, "14:00");
    const reviewedAt = validated ? at(-74, "09:00") : input.status === "complement_demande" ? at(-1, "09:00") : null;
    rows.professionalProfiles.push({
      id: profileId,
      userId: account.id,
      status: input.status,
      profession: input.profession,
      formationsComplementaires: input.formations,
      nightRateEur: input.nightRate,
      extraHourRateEur: input.extraRate,
      zoneRadiusKm: input.radius,
      bio: input.bio,
      inamiNumber: `4${String(input.n).padStart(2, "0")}${String(31_415_926 + input.n * 1_111).slice(0, 8)}`,
      submittedAt,
      reviewReason: input.reviewReason ?? null,
      reviewedAt,
      createdAt: at(-80, "11:00"),
      updatedAt: reviewedAt ?? submittedAt,
    });
    for (const communeIns of input.communes) rows.professionalCommunes.push({ profileId, communeIns });
    for (const communeIns of communesWithin(input.communes, input.radius)) {
      rows.professionalReach.push({ profileId, communeIns });
    }
    rows.professionalDocuments.push(
      {
        profileId,
        kind: "photo",
        storageKey: demoPhotoKey(input.n),
        fileName: "photo.svg",
        contentType: "image/svg+xml",
        sizeBytes: 400,
        uploadedAt: at(-80, "11:10"),
      },
      {
        profileId,
        kind: "diplome",
        storageKey: demoDocumentKey(`diplome-${input.key}`),
        fileName: "diplome.pdf",
        contentType: "application/pdf",
        sizeBytes: 900,
        uploadedAt: at(-80, "11:12"),
      },
    );
    if (input.status !== "complement_demande") {
      rows.professionalDocuments.push({
        profileId,
        kind: "attestation_inscription",
        storageKey: demoDocumentKey(`attestation-${input.key}`),
        fileName: "attestation-inscription.pdf",
        contentType: "application/pdf",
        sizeBytes: 900,
        uploadedAt: at(-80, "11:14"),
      });
    }
    for (const declaration of DECLARATIONS) {
      rows.professionalDeclarations.push({ profileId, declaration, version: DECLARATIONS_VERSION, acceptedAt: submittedAt });
    }
    if (validated) {
      for (let offset = 1; offset <= 21; offset++) {
        if ((offset + input.n) % 3 !== 0) {
          rows.professionalAvailability.push({ profileId, nightDate: day(offset), createdAt: at(-3, "18:00") });
        }
      }
      rows.adminJournal.push({
        occurredAt: reviewedAt!,
        action: "profil_valide",
        subjectUserId: account.id,
        subjectName: account.name,
        ...founder(camille),
      });
      const key = input.key.replace(/-/g, "_");
      rows.registrationFees.push(
        input.fee === "dispensee"
          ? { userId: account.id, status: "dispensee", createdAt: at(-3, "06:00"), updatedAt: at(-3, "06:00") }
          : {
              userId: account.id,
              status: "payee",
              stripeCheckoutSessionId: `cs_demo_inscription_${key}`,
              stripePaymentIntentId: `pi_demo_inscription_${key}`,
              amountTotal: 1490,
              paidAt: at(-1, "19:00"),
              createdAt: at(-1, "18:55"),
              updatedAt: at(-1, "19:00"),
            },
      );
    }
    if (input.status === "complement_demande") {
      rows.adminJournal.push({
        occurredAt: reviewedAt!,
        action: "complement_demande",
        subjectUserId: account.id,
        subjectName: account.name,
        detail: input.reviewReason ?? null,
        ...founder(elise),
      });
    }
    return { ...account, profileId, nightRate: input.nightRate, extraRate: input.extraRate };
  }

  const amelie = professional({
    key: "pro-amelie", firstName: "Amélie", lastName: "Renard", phone: "+32470000301", n: 0, status: "valide",
    profession: "sage_femme", nightRate: 150, extraRate: 15, communes: ["21009", "21005", "21004"], radius: 10,
    bio: "Sage-femme depuis huit ans, en maternité puis à domicile. J'accompagne les premières semaines avec calme : les tétées de nuit, l'endormissement, et le repos des parents.",
    formations: "Consultante en lactation, portage physiologique.",
    note: "sage-femme validée, Ixelles, Etterbeek, Bruxelles", signIn: true,
  });
  const nadia = professional({
    key: "pro-nadia", firstName: "Nadia", lastName: "Benali", phone: "+32470000302", n: 1, status: "valide",
    profession: "infirmiere_neonatologie", nightRate: 140, extraRate: 14, communes: ["21016", "21007"], radius: 10,
    bio: "Infirmière en néonatologie, j'ai travaillé six ans en service de soins intensifs néonatals. Je prends le relais la nuit pour que vous puissiez dormir en confiance.",
    formations: "Soins de développement, accompagnement des prématurés.",
    note: "infirmière validée, Uccle et Forest",
  });
  const ines = professional({
    key: "pro-ines", firstName: "Inès", lastName: "Lambotte", phone: "+32470000303", n: 2, status: "valide",
    profession: "puericultrice", nightRate: 135, extraRate: 12, communes: ["21018", "21019"], radius: 0,
    bio: "Puéricultrice en crèche puis en garde à domicile. J'aime les nuits tranquilles, les rituels du coucher et les petits carnets de nuit que je laisse aux parents au matin.",
    formations: "Massage bébé, sommeil du jeune enfant.",
    note: "puéricultrice validée, Woluwe-Saint-Lambert et Woluwe-Saint-Pierre, dispensée des frais d'inscription",
    fee: "dispensee",
  });
  const charlotte = professional({
    key: "pro-charlotte", firstName: "Charlotte", lastName: "Gilson", phone: "+32470000304", n: 3, status: "valide",
    profession: "sage_femme", nightRate: 160, extraRate: 16, communes: ["92094"], radius: 20,
    bio: "Sage-femme libérale à Namur. Je suis les familles du retour à la maison jusqu'aux trois mois de l'enfant, de jour comme de nuit.",
    formations: "Rééducation périnéale, allaitement.",
    note: "sage-femme validée, Namur et 20 km",
  });
  const sarah = professional({
    key: "pro-sarah", firstName: "Sarah", lastName: "Collignon", phone: "+32470000305", n: 4, status: "valide",
    profession: "infirmiere_neonatologie", nightRate: 145, extraRate: 15, communes: ["62063"], radius: 20,
    bio: "Infirmière pédiatrique et néonatale à Liège. Je veille sur les nuits des nouveau-nés et je transmets aux parents ce que j'ai observé.",
    formations: "Réanimation néonatale, portage.",
    note: "infirmière validée, Liège et 20 km",
  });
  professional({
    key: "pro-zoe", firstName: "Zoé", lastName: "Marchal", phone: "+32470000308", n: 7, status: "valide",
    profession: "puericultrice", nightRate: 130, extraRate: 12, communes: ["21015", "21006"], radius: 10,
    bio: "Puéricultrice à domicile depuis cinq ans, à Schaerbeek et autour. Je m'adapte au rythme de chaque bébé.",
    formations: "Accompagnement au sommeil, premiers secours pédiatriques.",
    note: "puéricultrice validée, Schaerbeek et Evere",
  });
  professional({
    key: "pro-lea", firstName: "Léa", lastName: "Fontaine", phone: "+32470000306", n: 5, status: "en_attente",
    profession: "sage_femme", nightRate: 140, extraRate: 14, communes: ["21015"], radius: 10,
    bio: "Jeune sage-femme, deux ans en salle de naissance. Je souhaite accompagner les familles la nuit, dans le calme.",
    formations: "Hypnonaissance.",
    note: "dossier en attente de vérification",
  });
  professional({
    key: "pro-manon", firstName: "Manon", lastName: "Hubert", phone: "+32470000307", n: 6, status: "complement_demande",
    profession: "puericultrice", nightRate: 130, extraRate: 12, communes: ["21004"], radius: 0,
    bio: "Puéricultrice, dix ans en crèche à Bruxelles. Disponible les nuits de semaine.",
    formations: "Premiers secours pédiatriques.",
    note: "complément demandé par les fondatrices",
    reviewReason: "Merci d'ajouter votre attestation d'inscription.",
  });

  // -------------------------------------------------------------------------
  // Requests, answers, conversations, gardes
  // -------------------------------------------------------------------------

  type Request = { id: string; family: Family; nightDate: string; createdAt: Date };

  function request(input: {
    family: Family;
    offset: number;
    start: string;
    createdOffset: number;
    children: ChildAge[];
    feedings: Feeding[];
    extraHours?: number;
    reason?: string;
    status?: "ouverte" | "attribuee" | "annulee";
    cancelledAt?: Date;
    requestedStart?: string;
    priority?: Pro;
    series?: string;
  }): Request {
    const id = randomUUID();
    const createdAt = at(input.createdOffset, "20:15");
    const f = input.family;
    rows.careRequests.push({
      id,
      familyUserId: f.id,
      status: input.status ?? "ouverte",
      urgent: input.offset - input.createdOffset <= 1,
      nightDate: day(input.offset),
      startTime: `${input.start}:00`,
      requestedStartTime: input.requestedStart ? `${input.requestedStart}:00` : null,
      extraHours: input.extraHours ?? 0,
      childAges: input.children,
      feedings: input.feedings,
      communeIns: f.commune.ins,
      postcode: f.commune.postcode,
      locality: f.commune.locality,
      nightStreet: f.street,
      nightHouseNumber: f.number,
      reason: input.reason ?? null,
      noMedicalConditionAt: createdAt,
      digestSentAt: input.offset - input.createdOffset > 1 ? at(input.createdOffset + 1, "08:00") : null,
      cancelledAt: input.status === "annulee" ? (input.cancelledAt ?? at(input.createdOffset + 1, "12:00")) : null,
      priorityProfileId: input.priority?.profileId ?? null,
      prioritySentAt: input.priority ? createdAt : null,
      seriesId: input.series ?? null,
      seriesWhole: Boolean(input.series),
      createdAt,
      updatedAt: createdAt,
    });
    return { id, family: f, nightDate: day(input.offset), createdAt };
  }

  type Answer = { id: string; request: Request; pro: Pro; answeredAt: Date };

  function answer(
    r: Request,
    pro: Pro,
    status: "en_attente" | "retenue" | "non_retenue" | "retiree",
    minutesAfter: number,
    proposed?: string,
  ): Answer {
    const id = randomUUID();
    const answeredAt = plusMinutes(r.createdAt, minutesAfter);
    rows.applications.push({
      id,
      requestId: r.id,
      profileId: pro.profileId,
      status,
      nightRateEur: pro.nightRate,
      extraHourRateEur: pro.extraRate,
      proposedStartTime: proposed ? `${proposed}:00` : null,
      answeredAt,
      createdAt: answeredAt,
      updatedAt: answeredAt,
    });
    return { id, request: r, pro, answeredAt };
  }

  type Line = ["famille" | "professionnelle", string, number];

  /** The answer's conversation: Berceo's amorce, the lines (minutes after the answer), and « bonne garde » once booked. */
  function conversation(a: Answer, lines: Line[], bookedAt?: Date, readByBoth = true): void {
    const id = randomUUID();
    rows.messages.push({ conversationId: id, author: "berceo", berceoKey: "amorce", createdAt: a.answeredAt });
    let last = a.answeredAt;
    for (const [author, body, minutes] of lines) {
      const createdAt = plusMinutes(a.answeredAt, minutes);
      rows.messages.push({ conversationId: id, author, body, createdAt });
      if (createdAt > last) last = createdAt;
    }
    if (bookedAt) {
      rows.messages.push({ conversationId: id, author: "berceo", berceoKey: "bonne_garde", createdAt: bookedAt });
      if (bookedAt > last) last = bookedAt;
    }
    rows.conversations.push({
      id,
      applicationId: a.id,
      requestId: a.request.id,
      profileId: a.pro.profileId,
      familyUserId: a.request.family.id,
      familyLastReadAt: readByBoth ? last : a.answeredAt,
      professionalLastReadAt: last,
      lastMessageAt: last,
      createdAt: a.answeredAt,
      updatedAt: last,
    });
  }

  let feeCount = 0;

  type Garde = { bookingId: string; paymentId: string | null; amountCents: number; answer: Answer; confirmedAt: Date };

  /**
   * A booking. `feePaid`: a garde of before JAM-623, booked by its paid
   * service fee. A newer garde is booked at once, with no payment.
   */
  function book(
    a: Answer,
    minutesAfterAnswer: number,
    extra: Partial<typeof bookings.$inferInsert> = {},
    feePaid = false,
  ): Garde {
    const bookingId = randomUUID();
    const confirmedAt = plusMinutes(a.answeredAt, minutesAfterAnswer);
    const amountCents = a.pro.nightRate * 3;
    let paymentId: string | null = null;
    if (feePaid) {
      paymentId = randomUUID();
      feeCount += 1;
      rows.payments.push({
        id: paymentId,
        requestId: a.request.id,
        applicationId: a.id,
        familyUserId: a.request.family.id,
        bookingId,
        nightDate: a.request.nightDate,
        nightRateEur: a.pro.nightRate,
        amountCents,
        status: "payee",
        stripeSessionId: `cs_demo_fee_${feeCount}`,
        stripePaymentIntentId: `pi_demo_fee_${feeCount}`,
        expiresAt: plusMinutes(confirmedAt, 28),
        paidAt: confirmedAt,
        createdAt: plusMinutes(confirmedAt, -2),
        updatedAt: confirmedAt,
      });
    }
    rows.bookings.push({
      id: bookingId,
      requestId: a.request.id,
      applicationId: a.id,
      profileId: a.pro.profileId,
      familyUserId: a.request.family.id,
      nightDate: a.request.nightDate,
      nightRateEur: a.pro.nightRate,
      extraHourRateEur: a.pro.extraRate,
      confirmedAt,
      createdAt: confirmedAt,
      ...extra,
    });
    return { bookingId, paymentId, amountCents, answer: a, confirmedAt };
  }

  type Stars = [number, number, number, number];

  /** Both sides' stars on a past garde, and the invitations that asked for them. */
  function rate(g: Garde, nightEnd: Date, byFamily: Stars | null, byPro: Stars | null): void {
    const familyUser = g.answer.request.family;
    const proUser = g.answer.pro;
    rows.ratingInvitations.push(
      { bookingId: g.bookingId, side: "famille", sentAt: plusMinutes(nightEnd, 120) },
      { bookingId: g.bookingId, side: "professionnelle", sentAt: plusMinutes(nightEnd, 120) },
    );
    if (byFamily) {
      const [score1, score2, score3, score4] = byFamily;
      rows.ratings.push({
        bookingId: g.bookingId, raterSide: "famille", raterUserId: familyUser.id, ratedUserId: proUser.id,
        score1, score2, score3, score4, createdAt: plusMinutes(nightEnd, 300),
      });
    }
    if (byPro) {
      const [score1, score2, score3, score4] = byPro;
      rows.ratings.push({
        bookingId: g.bookingId, raterSide: "professionnelle", raterUserId: proUser.id, ratedUserId: familyUser.id,
        score1, score2, score3, score4, createdAt: plusMinutes(nightEnd, 360),
      });
    }
  }

  /** A credit written before JAM-623. */
  function credit(f: Family, g: Garde | null, origin: CreditOrigin, issuedAt: Date, extra: Partial<typeof credits.$inferInsert> = {}): void {
    rows.credits.push({
      familyUserId: f.id,
      amountCents: g?.amountCents ?? 450,
      origin,
      paymentId: g?.paymentId ?? null,
      bookingId: g?.bookingId ?? null,
      issuedAt,
      expiresAt: plusMonths(issuedAt, 24),
      createdAt: issuedAt,
      updatedAt: issuedAt,
      ...extra,
    });
  }

  const newborn = (weeks: number): ChildAge[] => [{ value: weeks, unit: "semaines" }];

  // Laura (Sérénité, Ixelles): two answers to compare, one with an adapted schedule.
  {
    const r = request({
      family: laura, offset: 3, start: "20:30", createdOffset: -1, children: newborn(6), feedings: ["allaitement_maternel"],
      extraHours: 1, reason: "Nous souhaitons dormir une nuit complète avant la reprise du travail.",
    });
    const a1 = answer(r, amelie, "en_attente", 95);
    conversation(a1, [
      ["professionnelle", "Bonjour Laura, je suis disponible pour cette nuit. Souhaitez-vous que je vienne un peu plus tôt pour faire connaissance avec votre bébé ?", 2],
      ["famille", "Bonjour Amélie, merci pour votre réponse. Oui, avec plaisir, vers 20 h si cela vous convient.", 40],
      ["professionnelle", "Parfait, je note 20 h. Pensez à préparer le lait tiré au réfrigérateur pour la deuxième tétée.", 55],
    ]);
    const a2 = answer(r, nadia, "en_attente", 180, "21:30");
    conversation(a2, [["professionnelle", "Bonjour, je peux venir à partir de 21 h 30 seulement, j'ai proposé cet horaire.", 3]], undefined, false);
  }

  // Laura: a regular request, three nights answered at once, one at an adapted time.
  {
    const series = randomUUID();
    const nights = [7, 9, 11].map((offset) =>
      request({
        family: laura, offset, start: "21:00", createdOffset: -2,
        children: [{ value: 3, unit: "mois" }, { value: 3, unit: "mois" }], feedings: ["lait_infantile"], series,
      }),
    );
    const answers = nights.map((r, index) => answer(r, amelie, "en_attente", 240, index === 1 ? "22:00" : undefined));
    conversation(answers[answers.length - 1], [
      ["professionnelle", "Bonjour Laura, je peux prendre les trois nuits. Le mercredi, je propose 22 h, je termine une garde de jour.", 2],
      ["famille", "Très bien pour nous. Les jumeaux boivent toutes les trois heures environ.", 120],
    ]);
  }

  // Laura: a recent past garde with Amélie, rated by both sides, and an older one with its fee.
  {
    const r = request({ family: laura, offset: -10, start: "20:00", createdOffset: -16, children: newborn(3), feedings: ["allaitement_mixte"], status: "attribuee" });
    const a = answer(r, amelie, "retenue", 60);
    const g = book(a, 300, { reminderSentAt: at(-11, "10:00") });
    conversation(a, [
      ["famille", "Bonjour Amélie, le code de la porte d'entrée est sur la boîte aux lettres.", 320],
      ["professionnelle", "Merci, à mardi soir.", 340],
    ], g.confirmedAt);
    rate(g, at(-9, "07:00"), [5, 5, 5, 5], [5, 4, 5, 5]);
  }
  {
    const r = request({ family: laura, offset: -40, start: "21:00", createdOffset: -45, children: newborn(1), feedings: ["allaitement_maternel"], status: "attribuee" });
    const a = answer(r, amelie, "retenue", 50);
    const g = book(a, 150, { reminderSentAt: at(-41, "10:00") }, true);
    conversation(a, [["famille", "Merci Amélie, c'était notre première vraie nuit depuis la naissance.", 2900]], g.confirmedAt);
    rate(g, at(-39, "07:00"), [5, 5, 5, 4], [5, 5, 5, 5]);
  }

  // Laura: a credit a founder granted by hand, before JAM-623, and her favourites.
  credit(laura, null, "geste_berceo", at(-38, "11:00"), { grantedByUserId: camille.id, note: "Geste après un retard de réponse." });
  rows.adminJournal.push({ occurredAt: at(-38, "11:00"), action: "credit_accorde", subjectUserId: laura.id, subjectName: laura.name, detail: "4,50 €", ...founder(camille) });
  rows.favourites.push(
    { familyUserId: laura.id, profileId: amelie.profileId, createdAt: at(-9, "09:00") },
    { familyUserId: laura.id, profileId: ines.profileId, createdAt: at(-5, "21:00") },
  );

  // Marie (Premium, Woluwe-Saint-Lambert): a garde to come at an adapted time, a past one, one Berceo cancelled.
  {
    const r = request({
      family: marie, offset: 5, start: "21:30", requestedStart: "20:30", createdOffset: -3, children: newborn(10),
      feedings: ["allaitement_maternel", "lait_infantile"], status: "attribuee",
    });
    const a = answer(r, ines, "retenue", 120, "21:30");
    const g = book(a, 600);
    conversation(a, [
      ["professionnelle", "Bonjour Marie, je ne peux arriver qu'à 21 h 30 ce soir-là, je vous l'ai proposé.", 1],
      ["famille", "C'est d'accord, mon mari couchera la petite avant.", 400],
      ["professionnelle", "Merci. Je vous laisserai un carnet de nuit au matin.", 420],
    ], g.confirmedAt);
  }
  {
    const r = request({ family: marie, offset: -20, start: "20:00", createdOffset: -25, children: newborn(4), feedings: ["allaitement_maternel"], status: "attribuee" });
    const a = answer(r, ines, "retenue", 90);
    const g = book(a, 200, { reminderSentAt: at(-21, "10:00") });
    conversation(a, [["famille", "Merci pour cette nuit, nous avons enfin dormi.", 8000]], g.confirmedAt);
    rate(g, at(-19, "07:00"), [5, 5, 4, 5], null);
  }
  {
    const r = request({ family: marie, offset: 12, start: "20:00", createdOffset: -4, children: newborn(11), feedings: ["lait_infantile"], status: "annulee", cancelledAt: at(-1, "15:00") });
    const a = answer(r, ines, "retenue", 60);
    const note = "Annulée pour Berceo : la professionnelle est indisponible, la famille est prévenue par téléphone.";
    const g = book(a, 120, {
      status: "annulee", cancelledAt: at(-1, "15:00"), cancelledBy: "berceo", cancelledByUserId: camille.id,
      cancellationKind: "annulation", cancellationNote: note, reportHandledAt: at(-1, "15:00"), reportHandledBy: camille.id,
    });
    conversation(a, [], g.confirmedAt);
    rows.adminJournal.push({ occurredAt: at(-1, "15:00"), action: "garde_annulee_berceo", subjectUserId: marie.id, subjectName: marie.name, detail: note, ...founder(camille) });
  }

  // Julie (Parenthèse, Uccle): tonight's garde, a past one, one she cancelled, an old one the professional cancelled, and a priority request.
  {
    const r = request({ family: julie, offset: 0, start: "22:00", createdOffset: -1, children: newborn(2), feedings: ["allaitement_maternel"], status: "attribuee" });
    const a = answer(r, nadia, "retenue", 30);
    const g = book(a, 60, { reminderSentAt: at(-1, "10:00") });
    conversation(a, [
      ["famille", "Bonsoir Nadia, la petite dort dans notre chambre, nous préparons le lit d'appoint pour vous.", 70],
      ["professionnelle", "Merci Julie, j'arrive à 22 h.", 90],
    ], g.confirmedAt);
  }
  {
    const r = request({ family: julie, offset: -15, start: "21:00", createdOffset: -20, children: newborn(5), feedings: ["allaitement_mixte"], status: "attribuee" });
    const a = answer(r, nadia, "retenue", 45);
    const g = book(a, 180, { reminderSentAt: at(-16, "10:00") });
    conversation(a, [], g.confirmedAt);
    rate(g, at(-14, "08:00"), [5, 4, 5, 5], [5, 5, 5, 4]);
  }
  {
    const r = request({ family: julie, offset: 9, start: "20:30", createdOffset: -5, children: newborn(4), feedings: ["allaitement_maternel"], status: "annulee", cancelledAt: at(-1, "18:00") });
    const a = answer(r, nadia, "retenue", 60);
    const g = book(a, 120, { status: "annulee", cancelledAt: at(-1, "18:00"), cancelledBy: "famille", cancelledByUserId: julie.id, cancellationKind: "annulation", cancellationReason: "imprevu" });
    conversation(a, [["famille", "Je suis désolée, nous devons annuler, ma mère vient finalement nous aider.", 5560]], g.confirmedAt);
  }
  {
    const r = request({ family: julie, offset: -35, start: "20:30", createdOffset: -42, children: newborn(1), feedings: ["allaitement_maternel"], status: "annulee", cancelledAt: at(-36, "09:00") });
    const a = answer(r, nadia, "retenue", 40);
    const g = book(a, 90, { status: "annulee", cancelledAt: at(-36, "09:00"), cancelledBy: "professionnelle", cancelledByUserId: nadia.id, cancellationKind: "annulation", cancellationReason: "malade" }, true);
    conversation(a, [["professionnelle", "Je suis malade et je dois annuler, je suis vraiment navrée.", 8500]], g.confirmedAt);
    credit(julie, g, "annulation_professionnelle", at(-36, "09:00"));
  }
  request({ family: julie, offset: 6, start: "20:00", createdOffset: -1, children: newborn(5), feedings: ["allaitement_maternel"], priority: nadia });

  // Sophie (Découverte, Etterbeek): an urgent request, one she cancelled, and a garde the professional cancelled.
  request({ family: sophie, offset: 1, start: "19:30", createdOffset: 0, children: newborn(1), feedings: ["allaitement_maternel"], reason: "Mon conjoint est en déplacement cette semaine." });
  request({ family: sophie, offset: 4, start: "21:00", createdOffset: -3, children: newborn(1), feedings: ["lait_infantile"], status: "annulee", cancelledAt: at(-2, "09:00") });
  {
    const r = request({ family: sophie, offset: 8, start: "20:00", createdOffset: -6, children: newborn(2), feedings: ["allaitement_maternel"], status: "annulee", cancelledAt: at(-1, "08:30") });
    const a = answer(r, amelie, "retenue", 80);
    const g = book(a, 240, { status: "annulee", cancelledAt: at(-1, "08:30"), cancelledBy: "professionnelle", cancelledByUserId: amelie.id, cancellationKind: "annulation", cancellationReason: "malade" });
    conversation(a, [["professionnelle", "Je suis malade et je dois annuler, je suis vraiment navrée. Votre demande est republiée.", 6400]], g.confirmedAt);
  }

  // Claire (Une nuit, Namur): her paid night pass opens one garde, to come.
  {
    const r = request({ family: claire, offset: 2, start: "20:00", createdOffset: -1, children: newborn(8), feedings: ["lait_infantile"], status: "attribuee" });
    const a = answer(r, charlotte, "retenue", 50);
    const g = book(a, 100);
    conversation(a, [["professionnelle", "Bonjour Claire, à jeudi. Avez-vous un tire-lait ou faut-il que j'apporte des biberons ?", 110]], g.confirmedAt, false);
  }

  // Anne (Sérénité impayée, Liège): an absence reported and contested (litige), and an old garde rated.
  {
    const r = request({ family: anne, offset: -4, start: "20:00", createdOffset: -9, children: newborn(7), feedings: ["allaitement_maternel"], status: "annulee", cancelledAt: at(-3, "08:00") });
    const a = answer(r, sarah, "retenue", 70);
    const g = book(a, 160, {
      status: "annulee", cancelledAt: at(-3, "08:00"), cancelledBy: "professionnelle", cancelledByUserId: anne.id, cancellationKind: "absence",
      disputedAt: at(-3, "11:00"), disputedByUserId: sarah.id, reminderSentAt: at(-5, "10:00"),
    });
    conversation(a, [
      ["famille", "Nous vous avons attendue toute la soirée.", 7140],
      ["professionnelle", "Je suis venue à 20 h et personne n'a ouvert, j'ai sonné plusieurs fois.", 7160],
    ], g.confirmedAt);
  }
  {
    const r = request({ family: anne, offset: -50, start: "21:00", createdOffset: -55, children: newborn(2), feedings: ["allaitement_maternel"], status: "attribuee" });
    const a = answer(r, sarah, "retenue", 40);
    const g = book(a, 100, { reminderSentAt: at(-51, "10:00") }, true);
    conversation(a, [], g.confirmedAt);
    rate(g, at(-49, "08:00"), [4, 5, 5, 4], [5, 5, 4, 5]);
  }

  return { rows, accounts };
}

/** Today in Brussels, `YYYY-MM-DD`. */
export function brusselsToday(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Brussels" }).format(now);
}
