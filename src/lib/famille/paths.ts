import { SPACES } from "@/lib/auth/routing";
import { NEW_REQUEST_PATH } from "@/lib/demandes/paths";

/** The family's profile page, inside her space (and so behind its guard). */
export const PROFILE_PATH = `${SPACES.parent}/profil`;

/** The professionals' charter, read inside her space so the signed-in shell stays (round 2, JAM-301). */
export const FAMILY_CHARTER_PATH = `${SPACES.parent}/charte`;

/** The sleep consultation, booked inside her space so the signed-in shell stays (JAM-582). */
export const FAMILY_SLEEP_CONSULTATION_PATH = `${SPACES.parent}/consultation-sommeil`;

/**
 * The profile page, carrying where to go back to once her commune is saved:
 * the request form, with only `urgente=1` or `pour=<id>` kept.
 */
export function profileReturningTo(query: { urgente?: string; pour?: string }): string {
  const params = new URLSearchParams();
  if (query.urgente === "1") params.set("urgente", "1");
  if (query.pour) params.set("pour", query.pour);
  const search = params.toString();
  const back = search ? `${NEW_REQUEST_PATH}?${search}` : NEW_REQUEST_PATH;
  return `${PROFILE_PATH}?completer=1&retour=${encodeURIComponent(back)}`;
}

/** The return address when it is the request form (with at most `urgente=1` and `pour=<id>`), else null. */
export function safeProfileReturn(retour: unknown): string | null {
  if (typeof retour !== "string") return null;
  let url: URL;
  try {
    url = new URL(retour, "http://local.invalid");
  } catch {
    return null;
  }
  if (url.origin !== "http://local.invalid" || url.pathname !== NEW_REQUEST_PATH) return null;
  const query: { urgente?: string; pour?: string } = {};
  if (url.searchParams.get("urgente") === "1") query.urgente = "1";
  const pour = url.searchParams.get("pour");
  if (pour) query.pour = pour;
  const params = new URLSearchParams(query);
  const search = params.toString();
  return search ? `${NEW_REQUEST_PATH}?${search}` : NEW_REQUEST_PATH;
}
