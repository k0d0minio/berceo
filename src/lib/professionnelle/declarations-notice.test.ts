import { describe, expect, it } from "vitest";

import { noticeRecipients, type NoticeCandidate } from "./declarations-notice";

const TARGET = "next-version";

const pro = (profileId: string, over: Partial<NoticeCandidate> = {}): NoticeCandidate => ({
  profileId,
  status: "valide",
  version: "old-version",
  noticeVersion: null,
  suspendedAt: null,
  deletedAt: null,
  ...over,
});

describe("noticeRecipients", () => {
  it("selects every professionnelle whose version is not the target", () => {
    const rows = [pro("a"), pro("b", { version: null }), pro("c", { version: "another" })];
    expect(noticeRecipients(rows, TARGET).map((r) => r.profileId)).toEqual(["a", "b", "c"]);
  });

  it("includes en_attente and complement_demande with valide", () => {
    const rows = [pro("pending", { status: "en_attente" }), pro("complement", { status: "complement_demande" }), pro("ok")];
    expect(noticeRecipients(rows, TARGET).map((r) => r.profileId)).toEqual(["pending", "complement", "ok"]);
  });

  it("leaves out a draft or refused profile, and one already on the target version", () => {
    const rows = [
      pro("draft", { status: "brouillon" }),
      pro("refused", { status: "refuse" }),
      pro("current", { version: TARGET }),
      pro("ok"),
    ];
    expect(noticeRecipients(rows, TARGET).map((r) => r.profileId)).toEqual(["ok"]);
  });

  it("leaves out a suspended or deleted account", () => {
    const rows = [pro("s", { suspendedAt: new Date() }), pro("d", { suspendedAt: new Date(), deletedAt: new Date() })];
    expect(noticeRecipients(rows, TARGET)).toEqual([]);
  });

  it("sends once for each target version: a second run sends nothing", () => {
    const first = noticeRecipients([pro("a"), pro("b")], TARGET);
    expect(first).toHaveLength(2);
    const recorded = first.map((r) => ({ ...r, noticeVersion: TARGET }));
    expect(noticeRecipients(recorded, TARGET)).toEqual([]);
    // A later version warns her again.
    expect(noticeRecipients(recorded, "later-version")).toHaveLength(2);
  });
});
