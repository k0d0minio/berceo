"use server";

import { and, eq, inArray, sql } from "drizzle-orm";
import type { BatchItem } from "drizzle-orm/batch";
import { redirect } from "next/navigation";

import {
  db,
  professionalCommunes,
  professionalDeclarations,
  professionalDocuments,
  professionalProfiles,
  professionalReach,
  type DocumentKind,
  type ProfessionalStatus,
  type User,
} from "@/db";
import { currentUser } from "@/lib/auth/current-user";
import { SPACES, safeReturnPath } from "@/lib/auth/routing";
import { isKnownCommune } from "@/lib/communes";
import { deleteObject, inspectUpload, newStorageKey, presignUpload } from "@/lib/documents/storage";
import { sendEmail } from "@/lib/email/send";
import { fileReceivedEmail } from "@/lib/email/templates";
import { siteOrigin } from "@/lib/site-origin";
import { loadFile, type ProfessionalFile } from "@/lib/professionnelle/file";
import { reachOf } from "@/lib/professionnelle/reach";
import { removeFiles, type RemovableFile, type RemovalReport } from "@/lib/professionnelle/removals";
import { recordUpload } from "@/lib/professionnelle/uploads";
import {
  DECLARATIONS,
  DECLARATIONS_VERSION,
  RENEWING_STATUSES,
  REQUIREMENTS,
  canResend,
  canSubmit,
  changeNeedsReview,
  checkProfile,
  checkUpload,
  isEditable,
  missingDocuments,
  missingProfile,
  normalizeInami,
  parseProfessionalStatus,
  recordAnswer,
  reopenedStatus,
  uploadMatches,
  type DocumentsField,
  type FieldErrors,
  type ProfileField,
  type UploadError,
} from "@/lib/professionnelle/rules";
import { reopeningWithdrawsAnswers } from "@/lib/reservations/answers";
import { studentsAdmitted } from "@/lib/settings";

/*
 * The professional's file: steps 2 to 4 of the onboarding and the page of her
 * submitted file. Every argument is checked here at runtime, bound ones
 * included (Learned rules): who is asking, what she may change in her state,
 * and every value. Messages are catalogue keys (src/content/professionnelle.ts).
 */

export type FormMessage =
  | "enregistre"
  | "verrouille"
  | "autresJustificatifs"
  | "ferme"
  | "generique"
  | "declarations"
  | "statut";

const ONBOARDING = "/espace/professionnelle/inscription";
const SPACE = "/espace/professionnelle";
const CONFIRMED_FLAG = "declarations";
const CONFIRMED_VALUE = "confirmees";

/** Only a signed-in, verified professional reaches her file. */
async function professional(): Promise<User | null> {
  const who = await currentUser();
  if (who.status !== "ok" || who.user.role !== "professionnel") {
    console.error("[onboarding] action refused: not a professional", { status: who.status });
    return null;
  }
  return who.user;
}

/** The button a form was sent with, checked against the three allowed intents. */
type Intent = "continuer" | "plus-tard" | "enregistrer";
function isIntent(value: unknown): value is Intent {
  return value === "continuer" || value === "plus-tard" || value === "enregistrer";
}

/**
 * Deletes her files, each object before its row (onboarding-orphaned-objects):
 * a file whose object could not be deleted keeps its row and is reported in
 * `failed`, so nothing stays in the bucket that the purge cannot find.
 */
function removeDocuments(profileId: string, files: RemovableFile[]): Promise<RemovalReport> {
  return removeFiles(files, {
    deleteObject,
    deleteRows: async (ids) => {
      await db
        .delete(professionalDocuments)
        .where(and(inArray(professionalDocuments.id, ids), eq(professionalDocuments.profileId, profileId)));
    },
  });
}

/** Her files of these kinds. */
function documentsOf(file: ProfessionalFile, kinds: DocumentKind[]): RemovableFile[] {
  return file.documents.filter((d) => kinds.includes(d.kind));
}

// ---------------------------------------------------------------------------
// Step 2 — the profile
// ---------------------------------------------------------------------------

export type ProfileState = {
  errors?: FieldErrors<ProfileField>;
  message?: FormMessage;
  /** What was typed, so a refused form keeps it. */
  values?: {
    profession: string;
    formations: string;
    langues: string[];
    communes: string[];
    rayon: string;
    tarif: string;
    tarifHeure: string;
    bio: string;
  };
};

export async function saveProfile(_previous: ProfileState, form: FormData): Promise<ProfileState> {
  // The button she pressed: "continuer", "plus-tard" or, on her file's page, "enregistrer".
  const intent = form.get("intent");
  if (!isIntent(intent)) return { message: "generique" };
  const user = await professional();
  if (!user) return { message: "generique" };

  const file = await loadFile(user.id);
  const { profile } = file;
  if (!isEditable(profile.status)) return { message: "ferme" };

  const input = {
    profession: String(form.get("profession") ?? ""),
    formations: String(form.get("formations") ?? ""),
    langues: form.getAll("langues").map(String),
    communes: form.getAll("communes").map(String),
    rayon: String(form.get("rayon") ?? ""),
    tarif: String(form.get("tarif") ?? ""),
    tarifHeure: String(form.get("tarifHeure") ?? ""),
    bio: String(form.get("bio") ?? ""),
  };

  const { values, errors } = checkProfile(input, {
    studentsAdmitted: await studentsAdmitted(),
    currentProfession: profile.profession,
    isKnownCommune,
  });

  const professionChanges = values.profession !== profile.profession && !errors.profession;
  // A validated file changes profession only after she has reopened it.
  if (professionChanges && changeNeedsReview(profile.status, "profession")) {
    return { message: "verrouille", values: input };
  }

  // A submitted file stays complete: it is saved whole or not at all.
  const submitted = profile.status !== "brouillon";
  // A new profession on a waiting file is kept only if the documents on file already meet it;
  // otherwise she reopens her file (the dialog on her file's page) and goes through step 3 again.
  if (submitted && professionChanges) {
    const after = { ...file.state, draft: { ...file.state.draft, profession: values.profession } };
    if (Object.keys(missingDocuments(after)).length > 0) {
      return { message: "autresJustificatifs", values: input };
    }
  }
  const missing = missingProfile(values, (file.state.files.photo ?? 0) > 0);
  if (submitted || intent === "continuer") {
    const all = { ...missing, ...errors };
    if (Object.keys(all).length > 0) return { errors: all, values: input };
  }

  // Her communes, her radius and her reach save as one unit: an error on either keeps all three.
  const zoneSaves = !errors.communes && !errors.rayon;
  // No radius in the form keeps the stored one. A change of radius reopens no review.
  const zone = values.zone ?? { radiusKm: profile.zoneRadiusKm, wholeBelgium: profile.zoneWholeBelgium };

  // Every valid answer is kept; a field with an error keeps what it had.
  const next = {
    profession: errors.profession ? profile.profession : values.profession,
    formationsComplementaires: errors.formations
      ? profile.formationsComplementaires
      : values.formationsComplementaires,
    langues: errors.langues ? profile.langues : values.langues,
    nightRateEur: errors.tarif ? profile.nightRateEur : values.nightRateEur,
    extraHourRateEur: errors.tarifHeure ? profile.extraHourRateEur : values.extraHourRateEur,
    bio: errors.bio ? profile.bio : values.bio,
    ...(zoneSaves ? { zoneRadiusKm: zone.radiusKm, zoneWholeBelgium: zone.wholeBelgium } : {}),
    updatedAt: new Date(),
  };

  // The profile, its communes and its reach move together: Neon runs a batch as one transaction.
  const writes: BatchItem<"pg">[] = [
    db.update(professionalProfiles).set(next).where(eq(professionalProfiles.id, profile.id)),
  ];
  if (zoneSaves) {
    writes.push(db.delete(professionalCommunes).where(eq(professionalCommunes.profileId, profile.id)));
    if (values.communes.length > 0) {
      writes.push(
        db
          .insert(professionalCommunes)
          .values(values.communes.map((communeIns) => ({ profileId: profile.id, communeIns }))),
      );
    }
    const reach = reachOf(values.communes, zone);
    writes.push(db.delete(professionalReach).where(eq(professionalReach.profileId, profile.id)));
    if (reach.length > 0) {
      writes.push(
        db.insert(professionalReach).values(reach.map((communeIns) => ({ profileId: profile.id, communeIns }))),
      );
    }
  }

  try {
    await db.batch(writes as [BatchItem<"pg">, ...BatchItem<"pg">[]]);

    // A new profession drops the documents and the INAMI number it no longer asks for.
    if (professionChanges) {
      const required = next.profession ? REQUIREMENTS[next.profession] : null;
      const stale = (["diplome", "attestation_inscription"] as const).filter(
        (kind) => !required?.documents.includes(kind),
      );
      // The profile is saved: a file that could not go keeps its row and is logged.
      const { failed } = await removeDocuments(profile.id, documentsOf(file, stale));
      if (failed.length > 0) {
        console.error("[onboarding] stale documents not removed", { profileId: profile.id, failed });
      }
      if (!required?.inami && profile.inamiNumber) {
        await db
          .update(professionalProfiles)
          .set({ inamiNumber: null })
          .where(eq(professionalProfiles.id, profile.id));
      }
    }
  } catch (error) {
    console.error("[onboarding] profile not saved", { profileId: profile.id, error });
    return { message: "generique", values: input };
  }

  if (intent === "continuer") redirect(`${ONBOARDING}/justificatifs`);
  return { message: "enregistre", errors, values: input };
}

// ---------------------------------------------------------------------------
// Files — the photo and step 3's documents
// ---------------------------------------------------------------------------

const KINDS: readonly DocumentKind[] = ["diplome", "attestation_inscription", "photo"];

type UploadTicket =
  | { ok: true; url: string; key: string }
  | { ok: false; error: UploadError | "verrouille" | "ferme" | "echec" };

/** Step one of an upload: a presigned PUT for a file that passes the checks. */
export async function requestUpload(request: {
  kind: DocumentKind;
  contentType: string;
  size: number;
}): Promise<UploadTicket> {
  const user = await professional();
  if (!user || !request) return { ok: false, error: "echec" };
  const { kind, contentType, size } = request;
  if (!KINDS.includes(kind) || typeof contentType !== "string" || typeof size !== "number") {
    return { ok: false, error: "echec" };
  }

  const file = await loadFile(user.id);
  const { profile } = file;
  if (!isEditable(profile.status)) return { ok: false, error: "ferme" };
  if (kind !== "photo" && changeNeedsReview(profile.status, "documents")) {
    return { ok: false, error: "verrouille" };
  }

  const refused = checkUpload(kind, contentType, size, {
    profession: profile.profession,
    existing: file.state.files[kind] ?? 0,
  });
  if (refused) return { ok: false, error: refused };

  const key = newStorageKey(profile.id);
  try {
    return { ok: true, url: await presignUpload(key, contentType, size), key };
  } catch (error) {
    console.error("[onboarding] upload not presigned", { profileId: profile.id, error });
    return { ok: false, error: "echec" };
  }
}

type UploadResult =
  | { ok: true }
  | { ok: false; error: UploadError | "contenu" | "verrouille" | "ferme" | "echec" | "dernier" };

/**
 * Step two: the browser has PUT the file. The server checks what actually
 * arrived (size, and the first bytes against the declared type) and only then
 * records it; anything else is deleted from the bucket.
 */
export async function confirmUpload(request: {
  kind: DocumentKind;
  key: string;
  contentType: string;
  fileName: string;
}): Promise<UploadResult> {
  const user = await professional();
  if (!user || !request) return { ok: false, error: "echec" };
  const { kind, key, contentType, fileName } = request;
  if (
    !KINDS.includes(kind) ||
    typeof key !== "string" ||
    typeof contentType !== "string" ||
    typeof fileName !== "string"
  ) {
    return { ok: false, error: "echec" };
  }

  const file = await loadFile(user.id);
  const { profile } = file;
  // Only a key minted for her own profile, and only once.
  if (!key.startsWith(`profils/${profile.id}/`) || file.documents.some((d) => d.storageKey === key)) {
    return { ok: false, error: "echec" };
  }

  const discard = async (error: "contenu" | "verrouille" | "ferme" | "echec" | UploadError) => {
    await deleteObject(key).catch((e) => console.error("[onboarding] upload not discarded", { key, e }));
    return { ok: false as const, error };
  };

  if (!isEditable(profile.status)) return discard("ferme");
  if (kind !== "photo" && changeNeedsReview(profile.status, "documents")) return discard("verrouille");

  const uploaded = await inspectUpload(key).catch(() => null);
  if (!uploaded) return discard("echec");

  const refused = checkUpload(kind, contentType, uploaded.size, {
    profession: profile.profession,
    existing: file.state.files[kind] ?? 0,
  });
  if (refused) return discard(refused);
  if (!uploadMatches(kind, contentType, uploaded.size, uploaded.head)) return discard("contenu");

  // Recorded under her profile's lock, the limit and the key read inside it.
  const { outcome, replaced } = await recordUpload(profile.id, {
    kind,
    key,
    fileName: fileName.slice(0, 200) || "fichier",
    contentType,
    size: uploaded.size,
  });
  const answer = recordAnswer(outcome);
  if (answer.error) return answer.discard ? discard(answer.error) : { ok: false, error: answer.error };

  // Recorded: from here on the new file stays, whatever happens to the old ones.
  // Her photo is one file: the recording removed her other photo rows under the
  // lock; their objects go now.
  await Promise.all(
    replaced.map((old) =>
      deleteObject(old).catch((error) =>
        console.error("[onboarding] replaced photo not deleted", { profileId: profile.id, key: old, error }),
      ),
    ),
  );
  try {
    await db
      .update(professionalProfiles)
      .set({ updatedAt: new Date() })
      .where(eq(professionalProfiles.id, profile.id));
  } catch (error) {
    console.error("[onboarding] profile not touched after an upload", { profileId: profile.id, error });
  }
  return { ok: true };
}

/** Removes one of her files: its object, then its row, at once. */
export async function removeFile(id: string): Promise<UploadResult> {
  const user = await professional();
  if (!user || typeof id !== "string") return { ok: false, error: "echec" };

  const file = await loadFile(user.id);
  const doc = file.documents.find((d) => d.id === id);
  if (!doc) return { ok: false, error: "echec" };
  if (!isEditable(file.profile.status)) return { ok: false, error: "ferme" };
  if (doc.kind !== "photo" && changeNeedsReview(file.profile.status, "documents")) {
    return { ok: false, error: "verrouille" };
  }
  // A submitted file stays complete: the new file goes in before the last one comes out.
  if (file.profile.status !== "brouillon" && (file.state.files[doc.kind] ?? 0) <= 1) {
    return { ok: false, error: "dernier" };
  }

  // A failed object delete keeps the row: the file stays on her file and she can try again.
  const { removed } = await removeDocuments(file.profile.id, [doc]);
  if (!removed.includes(doc.id)) {
    console.error("[onboarding] file not removed", { id });
    return { ok: false, error: "echec" };
  }
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Step 3 — the INAMI number and moving on
// ---------------------------------------------------------------------------

export type DocumentsState = {
  errors?: FieldErrors<DocumentsField>;
  message?: FormMessage;
  values?: { inami: string };
};

export async function saveDocuments(_previous: DocumentsState, form: FormData): Promise<DocumentsState> {
  const intent = form.get("intent");
  if (!isIntent(intent)) return { message: "generique" };
  const user = await professional();
  if (!user) return { message: "generique" };

  const file = await loadFile(user.id);
  const { profile } = file;
  if (!isEditable(profile.status)) return { message: "ferme" };

  const raw = String(form.get("inami") ?? "");
  const values = { inami: raw };
  const required = profile.profession ? REQUIREMENTS[profile.profession].inami : false;
  const inami = raw.trim() ? normalizeInami(raw) : null;

  if (raw.trim() && !inami) return { errors: { inami: "inami" }, values };
  if (inami !== profile.inamiNumber && changeNeedsReview(profile.status, "documents")) {
    return { message: "verrouille", values };
  }

  const nextState = { ...file.state, inamiNumber: required ? inami : null };
  const missing = missingDocuments(nextState);
  const submitted = profile.status !== "brouillon";
  if ((submitted || intent === "continuer") && Object.keys(missing).length > 0) {
    return { errors: missing, values };
  }

  try {
    await db
      .update(professionalProfiles)
      .set({ inamiNumber: nextState.inamiNumber, updatedAt: new Date() })
      .where(eq(professionalProfiles.id, profile.id));
  } catch (error) {
    console.error("[onboarding] INAMI number not saved", { profileId: profile.id, error });
    return { message: "generique", values };
  }

  if (intent === "continuer") redirect(`${ONBOARDING}/declarations`);
  return { message: "enregistre", values };
}

// ---------------------------------------------------------------------------
// Step 4 — the declarations and the submission
// ---------------------------------------------------------------------------

export type DeclarationsState = { message?: FormMessage; ticked?: string[]; statut?: string };

/**
 * What a refused step-4 form answers: the boxes left empty and the missing
 * status, or null when both are there. A missing status alone is `statut`.
 */
function refusal(statut: ProfessionalStatus | null, ticked: string[]): DeclarationsState | null {
  const boxes = DECLARATIONS.every((d) => ticked.includes(d));
  if (boxes && statut) return null;
  return { message: boxes ? "statut" : "declarations", ticked, statut: statut ?? undefined };
}

export async function submitFile(
  _previous: DeclarationsState,
  form: FormData,
): Promise<DeclarationsState> {
  const user = await professional();
  if (!user) return { message: "generique" };

  const ticked = form.getAll("declarations").map(String);
  const statut = parseProfessionalStatus(form.get("statut"));
  const file = await loadFile(user.id);
  const refused = refusal(statut, ticked);
  if (refused) return refused;
  if (!canSubmit({ ...file.state, professionalStatus: statut }, ticked)) return { message: "generique", ticked, statut: statut ?? undefined };

  // One statement: the status moves only from `brouillon`, and the nine declarations are
  // inserted only for the row that moved. A second submit (a double click, another tab)
  // waits on the row lock, finds it no longer a draft, and inserts nothing.
  const now = new Date().toISOString();
  const rows = sql.join(
    DECLARATIONS.map((d) => sql`(${d}::declaration)`),
    sql`, `,
  );
  let moved = false;
  try {
    const result = await db.execute(sql`
      with submitted as (
        update ${professionalProfiles}
        set status = 'en_attente', status_professionnel = ${statut}::professional_status, submitted_at = ${now}::timestamptz, updated_at = ${now}::timestamptz
        where id = ${file.profile.id}::uuid and status = 'brouillon'
        returning id
      )
      insert into ${professionalDeclarations} (profile_id, declaration, version, accepted_at)
      select submitted.id, d.declaration, ${DECLARATIONS_VERSION}::text, ${now}::timestamptz
      from submitted cross join (values ${rows}) as d(declaration)
      returning profile_id
    `);
    moved = result.rows.length > 0;
  } catch (error) {
    console.error("[onboarding] file not submitted", { profileId: file.profile.id, error });
    return { message: "generique", ticked, statut: statut ?? undefined };
  }

  // The receipt leaves only for the request that moved the file; a failure is logged and never blocks.
  if (moved) {
    try {
      const siteUrl = await siteOrigin();
      await sendEmail(
        user.email,
        fileReceivedEmail({ siteUrl, prenom: user.firstName, url: `${siteUrl}${SPACES.professionnel}` }),
        `dossier-recu-${file.profile.id}`,
      );
    } catch (error) {
      console.error("[onboarding] receipt e-mail not sent", { profileId: file.profile.id, error });
    }
  }

  redirect(`${SPACE}?envoye=1`);
}

// ---------------------------------------------------------------------------
// The declarations of a new version, on a submitted file (onboarding-retour-1)
// ---------------------------------------------------------------------------

/**
 * She chooses her status and accepts the nine checkboxes of the current version
 * again. The status of her file, her `submitted_at` and her place in the queue stay as they are: only a fresh
 * set of rows is appended to the ledger.
 */
export async function renewDeclarations(
  _previous: DeclarationsState,
  form: FormData,
): Promise<DeclarationsState> {
  const user = await professional();
  if (!user) return { message: "generique" };

  const ticked = form.getAll("declarations").map(String);
  const statut = parseProfessionalStatus(form.get("statut"));
  const refused = refusal(statut, ticked);
  if (refused) return refused;

  // One statement: her status and the rows go in only for a submitted file that holds no set of the
  // current version yet. A second submit (a double click, another tab) inserts nothing.
  const now = new Date().toISOString();
  const rows = sql.join(
    DECLARATIONS.map((d) => sql`(${d}::declaration)`),
    sql`, `,
  );
  const renewing = sql.join(
    RENEWING_STATUSES.map((status) => sql`${status}::profile_status`),
    sql`, `,
  );
  try {
    await db.execute(sql`
      with renewed as (
        update ${professionalProfiles} as p
        set status_professionnel = ${statut}::professional_status, updated_at = ${now}::timestamptz
        where p.user_id = ${user.id}::uuid
          and p.status in (${renewing})
          and not exists (
            select 1 from ${professionalDeclarations} as prev
            where prev.profile_id = p.id and prev.version = ${DECLARATIONS_VERSION}::text
          )
        returning p.id
      )
      insert into ${professionalDeclarations} (profile_id, declaration, version, accepted_at)
      select renewed.id, d.declaration, ${DECLARATIONS_VERSION}::text, ${now}::timestamptz
      from renewed cross join (values ${rows}) as d(declaration)
    `);
  } catch (error) {
    console.error("[onboarding] declarations not renewed", { userId: user.id, error });
    return { message: "generique", ticked, statut: statut ?? undefined };
  }

  // Back where she was going, with the line that says the declarations are confirmed.
  const back = safeReturnPath(String(form.get("retour") ?? "")) ?? SPACE;
  redirect(`${back}${back.includes("?") ? "&" : "?"}${CONFIRMED_FLAG}=${CONFIRMED_VALUE}`);
}

// ---------------------------------------------------------------------------
// A validated file, reopened for a new profession or new documents
// ---------------------------------------------------------------------------

export async function reopenFile(): Promise<void> {
  const user = await professional();
  if (!user) redirect(SPACE);

  const file = await loadFile(user.id);
  const next = reopenedStatus(file.profile.status);
  if (next !== file.profile.status) {
    // One batch: a profile leaving `valide` takes her waiting answers with it,
    // so none comes back on a moved night at her old rate (D-146). The
    // withdrawal applies only if this update moved the status at `now`.
    const now = new Date();
    await db.batch([
      db
        .update(professionalProfiles)
        .set({ status: next, updatedAt: now })
        .where(
          and(eq(professionalProfiles.id, file.profile.id), eq(professionalProfiles.status, file.profile.status)),
        ),
      reopeningWithdrawsAnswers(file.profile.id, now),
    ]);
  }
  redirect(`${ONBOARDING}/profil`);
}

// ---------------------------------------------------------------------------
// Answering a complément (verification-back-office, D-50)
// ---------------------------------------------------------------------------

export type ResendState = { message?: "incomplet" | "generique" };

/**
 * "Renvoyer mon dossier": a complete file asked for a complément goes back to
 * the founders. `submitted_at` stays, so the file keeps its place in the
 * queue, and the declarations are not asked again.
 */
export async function resendFile(_previous: ResendState): Promise<ResendState> {
  const user = await professional();
  if (!user) return { message: "generique" };

  const file = await loadFile(user.id);
  if (!canResend(file.state)) return { message: "incomplet" };

  let moved: { id: string }[];
  try {
    moved = await db
      .update(professionalProfiles)
      .set({ status: "en_attente", updatedAt: new Date() })
      .where(and(eq(professionalProfiles.id, file.profile.id), eq(professionalProfiles.status, "complement_demande")))
      .returning({ id: professionalProfiles.id });
  } catch (error) {
    console.error("[onboarding] file not sent back", { profileId: file.profile.id, error });
    return { message: "generique" };
  }
  if (moved.length === 0) return { message: "incomplet" };

  redirect(`${SPACE}?renvoye=1`);
}
