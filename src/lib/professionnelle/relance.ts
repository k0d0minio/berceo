import type { ProfileStatus } from "@/db/schema";

/**
 * The reminders of an unfinished sign-up (JAM-941): the first when a draft has
 * stood unchanged for 2 days, the second at 7, never a third. "Unchanged" is
 * `updated_at`, which a sent reminder does not move, so it never re-arms.
 * Pure: the route reads the rows and sends.
 */
export const FIRST_AFTER_DAYS = 2;
export const SECOND_AFTER_DAYS = 7;
export const MAX_REMINDERS = 2;

const DAY_MS = 24 * 60 * 60 * 1000;

export type ReminderCandidate = {
  status: ProfileStatus;
  updatedAt: Date;
  relanceCount: number;
  suspendedAt: Date | null;
  deletedAt: Date | null;
};

/** The number of the reminder to send now (1 or 2), or null for none. */
export function reminderToSend(c: ReminderCandidate, now: Date): 1 | 2 | null {
  if (c.status !== "brouillon" || c.suspendedAt || c.deletedAt) return null;
  const idleDays = (now.getTime() - c.updatedAt.getTime()) / DAY_MS;
  if (c.relanceCount === 0 && idleDays >= FIRST_AFTER_DAYS) return 1;
  if (c.relanceCount === 1 && idleDays >= SECOND_AFTER_DAYS) return 2;
  return null;
}
