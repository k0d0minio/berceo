import { describe, expect, it } from "vitest";

import { reminderToSend, type ReminderCandidate } from "./relance";

/** Spec (JAM-941): reminders at 2 and 7 days of a draft left unchanged, never a third. */
const NOW = new Date("2026-12-18T09:00:00Z");
const daysAgo = (n: number) => new Date(NOW.getTime() - n * 24 * 60 * 60 * 1000);

const draft = (over: Partial<ReminderCandidate> = {}): ReminderCandidate => ({
  status: "brouillon",
  updatedAt: daysAgo(3),
  relanceCount: 0,
  suspendedAt: null,
  deletedAt: null,
  ...over,
});

describe("reminderToSend", () => {
  it("sends the first reminder after 2 days without change, not before", () => {
    expect(reminderToSend(draft({ updatedAt: daysAgo(2) }), NOW)).toBe(1);
    expect(reminderToSend(draft({ updatedAt: daysAgo(1.9) }), NOW)).toBeNull();
  });

  it("sends the second reminder at 7 days, not before", () => {
    expect(reminderToSend(draft({ relanceCount: 1, updatedAt: daysAgo(7) }), NOW)).toBe(2);
    expect(reminderToSend(draft({ relanceCount: 1, updatedAt: daysAgo(6) }), NOW)).toBeNull();
  });

  it("never sends a third", () => {
    expect(reminderToSend(draft({ relanceCount: 2, updatedAt: daysAgo(30) }), NOW)).toBeNull();
  });

  it("sends nothing once she has received two, however long the draft stays", () => {
    for (const days of [8, 15, 60, 365]) {
      expect(reminderToSend(draft({ relanceCount: 2, updatedAt: daysAgo(days) }), NOW)).toBeNull();
    }
  });

  it("sends nothing to a file past the draft", () => {
    for (const status of ["en_attente", "complement_demande", "valide", "refuse"] as const) {
      expect(reminderToSend(draft({ status, updatedAt: daysAgo(10) }), NOW)).toBeNull();
    }
  });

  it("sends nothing to a suspended or deleted account", () => {
    expect(reminderToSend(draft({ suspendedAt: daysAgo(1) }), NOW)).toBeNull();
    expect(reminderToSend(draft({ deletedAt: daysAgo(1) }), NOW)).toBeNull();
  });
});
