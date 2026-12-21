import type { ProfileStatus } from "@/db/schema";

import { RENEWING_STATUSES } from "./rules";

/**
 * Who gets the notice before a new version of the declarations
 * (scripts/send-declarations-notice.ts): a professionnelle whose profile
 * status is in RENEWING_STATUSES, whose last acceptance is not of the target
 * version, who was not already sent the notice for that version, and whose
 * account is neither suspended nor deleted. Pure: the script reads the rows,
 * sends, and records `declarations_notice_version`.
 */
export type NoticeCandidate = {
  profileId: string;
  status: ProfileStatus;
  /** The version of her latest acceptance, null when she has none. */
  version: string | null;
  /** The version her notice announced, null when none was sent. */
  noticeVersion: string | null;
  suspendedAt: Date | null;
  deletedAt: Date | null;
};

export function noticeRecipients<T extends NoticeCandidate>(candidates: readonly T[], target: string): T[] {
  return candidates.filter(
    (c) =>
      (RENEWING_STATUSES as readonly ProfileStatus[]).includes(c.status) &&
      c.version !== target &&
      c.noticeVersion !== target &&
      !c.suspendedAt &&
      !c.deletedAt,
  );
}
